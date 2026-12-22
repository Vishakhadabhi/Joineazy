
import pool from "../config/db.js";

// PROFESSOR/ADMIN: Create an assignment
export const createAssignment = async (req, res) => {
  const {
    title,
    description,
    dueDate,
    onedriveLink,
    assignToAll,
    groupIds = [],
  } = req.body;

  if (!title?.trim() || !dueDate || !onedriveLink?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Title, due date and OneDrive link are required.",
    });
  }

  if (!assignToAll && (!Array.isArray(groupIds) || groupIds.length === 0)) {
    return res.status(400).json({
      success: false,
      message: "Select at least one group or assign to all students.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO assignments
       (title, description, due_date, onedrive_link, assign_to_all, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title.trim(),
        description || "",
        dueDate,
        onedriveLink.trim(),
        Boolean(assignToAll),
        req.user.id,
      ]
    );

    const assignment = result.rows[0];

    if (!assignToAll) {
      const uniqueGroupIds = [...new Set(groupIds.map(Number))];

      for (const groupId of uniqueGroupIds) {
        if (!Number.isInteger(groupId) || groupId <= 0) {
          throw new Error("Invalid group selected.");
        }

        await client.query(
          `INSERT INTO assignment_groups (assignment_id, group_id)
           VALUES ($1, $2)
           ON CONFLICT (assignment_id, group_id) DO NOTHING`,
          [assignment.id, groupId]
        );
      }
    }

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Assignment created successfully.",
      assignment,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create assignment:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not create assignment.",
    });
  } finally {
    client.release();
  }
};


// STUDENT: Get assignments for the student's groups
// ADMIN: Get all assignments
export const getAssignments = async (req, res) => {
  try {
    if (req.user.role === "ADMIN") {
      const result = await pool.query(
        `SELECT
           a.*,
           COALESCE(
             JSON_AGG(
               DISTINCT JSONB_BUILD_OBJECT('id', g.id, 'name', g.name)
             ) FILTER (WHERE g.id IS NOT NULL),
             '[]'
           ) AS assigned_groups,
           COUNT(DISTINCT gm.user_id)::int AS total_members,
           COUNT(DISTINCT sc.user_id)::int AS confirmed_members
         FROM assignments a
         LEFT JOIN assignment_groups ag ON ag.assignment_id = a.id
         LEFT JOIN groups g ON g.id = ag.group_id
         LEFT JOIN group_members gm ON gm.group_id = g.id
         LEFT JOIN submission_confirmations sc
           ON sc.assignment_id = a.id
           AND sc.group_id = g.id
           AND sc.user_id = gm.user_id
         GROUP BY a.id
         ORDER BY a.created_at DESC`
      );

      return res.json({
        success: true,
        assignments: result.rows,
      });
    }

    const result = await pool.query(
      `SELECT
         a.id,
         a.title,
         a.description,
         a.due_date,
         a.onedrive_link,
         a.assign_to_all,
         g.id AS group_id,
         g.name AS group_name,
         COUNT(DISTINCT gm.user_id)::int AS total_members,
         COUNT(DISTINCT sc.user_id)::int AS confirmed_members,
         EXISTS (
           SELECT 1
           FROM submission_confirmations mine
           WHERE mine.assignment_id = a.id
             AND mine.group_id = g.id
             AND mine.user_id = $1
         ) AS confirmed_by_me
       FROM assignments a
       JOIN groups g ON (
         a.assign_to_all = TRUE
         OR EXISTS (
           SELECT 1
           FROM assignment_groups ag
           WHERE ag.assignment_id = a.id
             AND ag.group_id = g.id
         )
       )
       JOIN group_members my_members
         ON my_members.group_id = g.id
         AND my_members.user_id = $1
       LEFT JOIN group_members gm ON gm.group_id = g.id
       LEFT JOIN submission_confirmations sc
         ON sc.assignment_id = a.id
         AND sc.group_id = g.id
         AND sc.user_id = gm.user_id
       GROUP BY a.id, g.id
       ORDER BY a.due_date ASC`,
      [req.user.id]
    );

    res.json({
      success: true,
      assignments: result.rows,
    });
  } catch (error) {
    console.error("Get assignments:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not fetch assignments.",
    });
  }
};


// STUDENT: Confirm that they submitted an assignment
export const confirmSubmission = async (req, res) => {
  const { assignmentId } = req.params;
  const { groupId } = req.body;

  if (!groupId) {
    return res.status(400).json({
      success: false,
      message: "Group ID is required.",
    });
  }

  try {
    const membership = await pool.query(
      `SELECT g.id
       FROM groups g
       JOIN group_members gm ON gm.group_id = g.id
       WHERE g.id = $1 AND gm.user_id = $2`,
      [groupId, req.user.id]
    );

    if (membership.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this group.",
      });
    }

    const assignment = await pool.query(
      `SELECT a.id
       FROM assignments a
       WHERE a.id = $1
         AND (
           a.assign_to_all = TRUE
           OR EXISTS (
             SELECT 1
             FROM assignment_groups ag
             WHERE ag.assignment_id = a.id
               AND ag.group_id = $2
           )
         )`,
      [assignmentId, groupId]
    );

    if (assignment.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found for this group.",
      });
    }

    const result = await pool.query(
      `INSERT INTO submission_confirmations
       (assignment_id, group_id, user_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (assignment_id, group_id, user_id) DO NOTHING
       RETURNING *`,
      [assignmentId, groupId, req.user.id]
    );

    res.status(201).json({
      success: true,
      message: result.rows.length
        ? "Submission confirmed successfully."
        : "You have already confirmed this submission.",
      confirmation: result.rows[0] || null,
    });
  } catch (error) {
    console.error("Confirm submission:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not confirm submission.",
    });
  }
};


// ADMIN: Delete an assignment
export const deleteAssignment = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM assignments
       WHERE id = $1
       RETURNING id`,
      [req.params.assignmentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found.",
      });
    }

    res.json({
      success: true,
      message: "Assignment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete assignment:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not delete assignment.",
    });
  }
};
