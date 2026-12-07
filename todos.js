const express = require('express');
const { pool } = require('../db');
const {
  validateTodoId,
  validateCreateTodo,
  validateUpdateTodo,
} = require('../middleware/validation');

const router = express.Router();

// GET /api/todos - Retrieve all todos (optional ?completed=true|false and ?priority=low|medium|high)
router.get('/', async (req, res, next) => {
  try {
    const conditions = [];
    const values = [];

    if (req.query.completed !== undefined) {
      if (req.query.completed === 'true' || req.query.completed === 'false') {
        values.push(req.query.completed === 'true');
        conditions.push(`completed = $${values.length}`);
      } else {
        return res.status(400).json({
          success: false,
          errors: ['Query parameter "completed" must be "true" or "false".'],
        });
      }
    }

    if (req.query.priority !== undefined) {
      const normalizedPriority = String(req.query.priority).toLowerCase();
      if (['low', 'medium', 'high'].includes(normalizedPriority)) {
        values.push(normalizedPriority);
        conditions.push(`priority = $${values.length}`);
      } else {
        return res.status(400).json({
          success: false,
          errors: ['Query parameter "priority" must be one of: low, medium, high.'],
        });
      }
    }

    let query = 'SELECT * FROM todos';
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    query += ' ORDER BY created_at DESC, id DESC';

    const result = await pool.query(query, values);
    return res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/todos/:id - Retrieve a single todo by ID
router.get('/:id', async (req, res, next) => {
  try {
    const idCheck = validateTodoId(req.params.id);
    if (!idCheck.valid) {
      return res.status(400).json({
        success: false,
        errors: [idCheck.error],
      });
    }

    const result = await pool.query('SELECT * FROM todos WHERE id = $1', [idCheck.value]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Todo with ID ${idCheck.value} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/todos - Create a new todo
router.post('/', async (req, res, next) => {
  try {
    const validation = validateCreateTodo(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors,
      });
    }

    const { title, description, completed, priority, due_date } = validation.data;
    const insertQuery = `
      INSERT INTO todos (title, description, completed, priority, due_date)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [title, description, completed, priority, due_date];
    const result = await pool.query(insertQuery, values);

    return res.status(201).json({
      success: true,
      message: 'Todo created successfully.',
      data: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/todos/:id - Update an existing todo (full or partial update)
router.put('/:id', async (req, res, next) => {
  try {
    const idCheck = validateTodoId(req.params.id);
    if (!idCheck.valid) {
      return res.status(400).json({
        success: false,
        errors: [idCheck.error],
      });
    }

    const validation = validateUpdateTodo(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        errors: validation.errors,
      });
    }

    const fields = Object.keys(validation.data);
    const setClauses = fields.map((field, index) => `${field} = $${index + 1}`);
    setClauses.push('updated_at = NOW()');

    const values = fields.map((field) => validation.data[field]);
    values.push(idCheck.value);

    const updateQuery = `
      UPDATE todos
      SET ${setClauses.join(', ')}
      WHERE id = $${values.length}
      RETURNING *
    `;

    const result = await pool.query(updateQuery, values);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Todo with ID ${idCheck.value} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Todo updated successfully.',
      data: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/todos/:id - Delete a todo by ID
router.delete('/:id', async (req, res, next) => {
  try {
    const idCheck = validateTodoId(req.params.id);
    if (!idCheck.valid) {
      return res.status(400).json({
        success: false,
        errors: [idCheck.error],
      });
    }

    const result = await pool.query(
      'DELETE FROM todos WHERE id = $1 RETURNING *',
      [idCheck.value]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Todo with ID ${idCheck.value} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Todo deleted successfully.',
      data: result.rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
