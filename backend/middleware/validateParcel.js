function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required.',
    });
  }

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required.',
    });
  }

  const numericWeight = Number(weightKg);
  if (Number.isNaN(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number between 0.1 and 30.',
    });
  }

  const allowedServiceTypes = ['standard', 'express'];
  if (serviceType !== undefined && !allowedServiceTypes.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either standard or express.',
    });
  }

  next();
}

module.exports = validateParcel;
