import mongoose from 'mongoose';

const LeadSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true   // mandatory field
  },
  email: { 
    type: String, 
    required: true, 
    unique: true     // duplicate emails nahi chalenge
  },
  phone: { 
    type: String, 
    required: true 
  },
  company: { 
    type: String, 
    required: true 
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'], // sirf ye 5 values allowed
    default: 'New'
  },
  notes: { 
    type: String, 
    default: '' 
  },
}, { 
  timestamps: true  // automatically createdAt aur updatedAt add karta hai
});

// Agar model already exist karta hai toh reuse karo, warna naya banao
export default mongoose.models.Lead || mongoose.model('Lead', LeadSchema);