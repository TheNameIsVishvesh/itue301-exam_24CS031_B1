function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (
    typeof destinationCity !== 'string' ||
    destinationCity.trim().length === 0
  ) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string.',
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    Number.isNaN(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number between 0.1 and 30.',
    });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either "standard" or "express".',
    });
  }

  next();
}

module.exports = validateParcel;
