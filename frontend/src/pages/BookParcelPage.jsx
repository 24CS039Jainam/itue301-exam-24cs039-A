import { useState } from 'react';

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');

  // Derived during render (not stored in separate state)
  const numericWeight = parseFloat(weightKg) || 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge =
    serviceType === 'express' ? Math.round(baseCharge * 1.5) : Math.round(baseCharge);

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(
      `Ready to book parcel to ${destinationCity || 'destination'} (${weightKg} kg, ${serviceType}). Backend API will be connected in Phase 3.`
    );
  };

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book a Parcel</h1>
        <p className="subtitle">Enter parcel details to calculate charge and book shipment</p>

        {message && <div className="alert alert-info">{message}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              <option value="">Select origin hub</option>
              <option value="hub-ahmedabad">Ahmedabad Central Hub</option>
              <option value="hub-surat">Surat South Hub</option>
              <option value="hub-vadodara">Vadodara East Hub</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Vadodara"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weightKg">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                min="0.1"
                max="30"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType">Service Type</label>
              <select
                id="serviceType"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>
          </div>

          <div className="charge-preview">
            <span>Estimated Charge:</span>
            <strong>Rs. {estimatedCharge}</strong>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Book Parcel
          </button>
        </form>
      </div>
    </section>
  );
}
