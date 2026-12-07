const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];

function isValidIsoDate(value) {
  if (typeof value !== 'string' && !(value instanceof Date)) {
    return false;
  }
  const timestamp = Date.parse(value);
  return !Number.isNaN(timestamp);
}

function validateTodoId(rawId) {
  if (!/^\d+$/.test(String(rawId))) {
    return { valid: false, error: 'Todo ID must be a positive integer.' };
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { valid: false, error: 'Todo ID must be a positive integer.' };
  }
  return { valid: true, value: id };
}

function validateCreateTodo(body) {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object.'] };
  }

  if (typeof body.title !== 'string' || body.title.trim().length === 0) {
    errors.push('Field "title" is required and must be a non-empty string.');
  } else if (body.title.trim().length > 255) {
    errors.push('Field "title" must not exceed 255 characters.');
  }

  if (body.description !== undefined && body.description !== null) {
    if (typeof body.description !== 'string') {
      errors.push('Field "description" must be a string.');
    }
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      errors.push('Field "completed" must be a boolean (true or false).');
    }
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== 'string' || !ALLOWED_PRIORITIES.includes(body.priority.toLowerCase())) {
      errors.push(`Field "priority" must be one of: ${ALLOWED_PRIORITIES.join(', ')}.`);
    }
  }

  if (body.due_date !== undefined && body.due_date !== null) {
    if (!isValidIsoDate(body.due_date)) {
      errors.push('Field "due_date" must be a valid date string or null.');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      title: body.title.trim(),
      description: typeof body.description === 'string' ? body.description.trim() : '',
      completed: body.completed !== undefined ? body.completed : false,
      priority: body.priority ? body.priority.toLowerCase() : 'medium',
      due_date: body.due_date ? new Date(body.due_date).toISOString() : null,
    },
  };
}

function validateUpdateTodo(body) {
  const errors = [];
  const updates = {};

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, errors: ['Request body must be a JSON object.'] };
  }

  const allowedFields = ['title', 'description', 'completed', 'priority', 'due_date'];
  const providedFields = Object.keys(body).filter((key) => allowedFields.includes(key));

  if (providedFields.length === 0) {
    return {
      valid: false,
      errors: [`At least one valid field must be provided (${allowedFields.join(', ')}).`],
    };
  }

  if (body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      errors.push('Field "title" must be a non-empty string.');
    } else if (body.title.trim().length > 255) {
      errors.push('Field "title" must not exceed 255 characters.');
    } else {
      updates.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (body.description !== null && typeof body.description !== 'string') {
      errors.push('Field "description" must be a string or null.');
    } else {
      updates.description = body.description === null ? '' : body.description.trim();
    }
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      errors.push('Field "completed" must be a boolean (true or false).');
    } else {
      updates.completed = body.completed;
    }
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== 'string' || !ALLOWED_PRIORITIES.includes(body.priority.toLowerCase())) {
      errors.push(`Field "priority" must be one of: ${ALLOWED_PRIORITIES.join(', ')}.`);
    } else {
      updates.priority = body.priority.toLowerCase();
    }
  }

  if (body.due_date !== undefined) {
    if (body.due_date === null) {
      updates.due_date = null;
    } else if (!isValidIsoDate(body.due_date)) {
      errors.push('Field "due_date" must be a valid date string or null.');
    } else {
      updates.due_date = new Date(body.due_date).toISOString();
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data: updates };
}

module.exports = {
  validateTodoId,
  validateCreateTodo,
  validateUpdateTodo,
};
