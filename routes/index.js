const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { body, validationResult } = require('express-validator');

/* GET home page. */
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM messages ORDER BY added DESC');
    res.render('index', { title: 'Mini Messageboard', messages: result.rows });
  } catch (err) {
    next(err);
  }
});

/* GET new message form. */
router.get('/new', function(req, res, next) {
  res.render('form', { title: 'New Message' });
});

/* POST new message. */
router.post(
  '/new',
  [
    body('messageUser').trim().isLength({ min: 1 }).escape(),
    body('messageText').trim().isLength({ min: 1 }).escape(),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('form', {
        title: 'New Message',
        errors: errors.array(),
        message: req.body,
      });
    }

    const { messageText, messageUser } = req.body;
    try {
      await pool.query('INSERT INTO messages (text, "user") VALUES ($1, $2)', [
        messageText,
        messageUser,
      ]);
      res.redirect('/');
    } catch (err) {
      next(err);
    }
  }
);

/* GET message details. */
router.get('/message/:id', async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM messages WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).send('Message not found');
    }
    res.render('message', { message: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
