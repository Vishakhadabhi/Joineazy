
import pool from "../config/db.js";

// GET: Logged-in student's groups
export const getGroups = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.name,
         g.created_at,
         g.created_by,
         COUNT(gm.user_id)::int AS member_count,
         COALESCE(
           JSON_AGG(
             JSON_BUILD_OBJECT(
               'id', u.id,
               'name', u.name,
               'email', u.email,
               'role', gm.role
             )
           ) FILTER (WHERE u.id IS NOT NULL),
           '[]'
         ) AS members
       FROM groups g
       JOIN group_members my_members
         ON my_members.group_id = g.id
       LEFT JOIN group_members gm
         ON gm.group_id = g.id
       LEFT JOIN users u
         ON u.id = gm.user_id
       WHERE my_members.user_id = $1
       GROUP BY g.id
       ORDER BY g.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      groups: result.rows,
    });
  } catch (error) {
    console.error("Get groups error:", error.message);
    res.status(500).json({
      success: false,
      message: "Could not fetch groups",
    });
  }
};

// POST: Create a group
export const createGroup = async (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Group name is required",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const groupResult = await client.query(
      `INSERT INTO groups (name, created_by)
       VALUES ($1, $2)
       RETURNING id, name, created_by, created_at`,
      [name.trim(), req.user.id]
    );

    const group = groupResult.rows[0];

    // Automatically add the creator as a group member.
    await client.query(
      `INSERT INTO group_members (group_id, user_id, role)
       VALUES ($1, $2, 'ADMIN')`,
      [group.id, req.user.id]
    );

    await client.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Group created successfully",
      group,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create group error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not create group",
    });
  } finally {
    client.release();
  }
};

// POST: Add an existing student by email
export const addGroupMember = async (req, res) => {
  const { groupId } = req.params;
  const { email } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: "Student email is required",
    });
  }

  try {
    // Only the group creator can add members.
    const groupResult = await pool.query(
      "SELECT id FROM groups WHERE id = $1 AND created_by = $2",
      [groupId, req.user.id]
    );

    if (groupResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "Only the group creator can add members",
      });
    }

    const studentResult = await pool.query(
      `SELECT id, name, email
       FROM users
       WHERE email = $1 AND role = 'STUDENT'`,
      [email.trim().toLowerCase()]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No registered student found with this email",
      });
    }

    const student = studentResult.rows[0];

    const result = await pool.query(
      `INSERT INTO group_members (group_id, user_id, role)
       VALUES ($1, $2, 'MEMBER')
       ON CONFLICT (group_id, user_id) DO NOTHING
       RETURNING id`,
      [groupId, student.id]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "This student is already in the group",
      });
    }

    res.status(201).json({
      success: true,
      message: "Student added successfully",
      member: student,
    });
  } catch (error) {
    console.error("Add member error:", error.message);

    res.status(500).json({
      success: false,
      message: "Could not add student",
    });
  }
};
