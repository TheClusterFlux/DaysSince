const {
  teamNameParamSchema,
  createEventBodySchema,
  updateTeamBodySchema,
  eventIdParamSchema,
} = require('../schemas/apiContracts');

const formatIssues = (error) =>
  error.errors.map((e) => ({
    path: e.path.length ? e.path.join('.') : '(root)',
    message: e.message,
  }));

const validateTeamName = (req, res, next) => {
  const result = teamNameParamSchema.safeParse(req.params.teamName);
  if (!result.success) {
    const message = result.error.errors[0]?.message || 'Invalid team name.';
    return res.status(400).json({
      error: message,
      issues: formatIssues(result.error),
    });
  }
  next();
};

const validateEvent = (req, res, next) => {
  const result = createEventBodySchema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.errors[0]?.message || 'Invalid request body.';
    return res.status(400).json({
      error: message,
      issues: formatIssues(result.error),
    });
  }
  req.body = result.data;
  next();
};

const validateTeam = (req, res, next) => {
  const result = updateTeamBodySchema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.errors[0]?.message || 'Invalid request body.';
    return res.status(400).json({
      error: message,
      issues: formatIssues(result.error),
    });
  }
  req.body = result.data;
  next();
};

const validateEventId = (req, res, next) => {
  const result = eventIdParamSchema.safeParse(req.params.eventId);
  if (!result.success) {
    const message = result.error.errors[0]?.message || 'Invalid event ID';
    return res.status(400).json({
      error: message,
      issues: formatIssues(result.error),
    });
  }
  next();
};

module.exports = {
  validateTeamName,
  validateEvent,
  validateTeam,
  validateEventId,
};
