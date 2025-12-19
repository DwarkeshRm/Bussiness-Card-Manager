import express from 'express';
import Card from '../models/Card.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get cards (role-based)
router.get('/', authenticate, async (req, res) => {
  try {
    let cards;
    
    if (req.user.role === 'admin') {
      cards = await Card.find().sort({ createdAt: -1 });
    } else {
      cards = await Card.find({ createdBy: req.user.username }).sort({ createdAt: -1 });
    }

    res.json(cards);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create card
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, company, position, phone, address, logo } = req.body;

    const card = new Card({
      name,
      company,
      position,
      phone,
      address,
      logo,
      createdBy: req.user.username
    });

    await card.save();
    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update card
router.put('/:id', authenticate, async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    // Check if user can edit this card
    if (req.user.role !== 'admin' && card.createdBy !== req.user.username) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedCard = await Card.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedCard);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete card
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const card = await Card.findById(req.params.id);
    
    if (!card) {
      return res.status(404).json({ message: 'Card not found' });
    }

    // Check if user can delete this card
    if (req.user.role !== 'admin' && card.createdBy !== req.user.username) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: 'Card deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;