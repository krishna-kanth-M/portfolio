const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the same directory
app.use(express.static(__dirname));

// API route to handle contact form submissions
app.post('/api/contact', (req, res) => {
    const { name, service, email, message } = req.body;

    // Create formatted text content to store in the file
    const textContent = `Name: ${name}\nEmail: ${email}\nService: ${service}\nMessage: ${message}\n------------------------\n`;

    // Create a unique filename for each submission using name and timestamp
    const timestamp = Date.now();
    const safeName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `message_${safeName}_${timestamp}.txt`;

    // Use a "messages" folder to keep files organized
    const messagesDir = path.join(__dirname, 'messages');

    // Ensure the messages directory exists, if not create it
    if (!fs.existsSync(messagesDir)) {
        fs.mkdirSync(messagesDir);
    }

    const filePath = path.join(messagesDir, filename);

    // Write the data to a separate text file
    fs.writeFile(filePath, textContent, (err) => {
        if (err) {
            console.error('Error writing file:', err);
            return res.status(500).json({ error: 'Failed to save message' });
        }
        console.log(`Saved new message to ${filename}`);
        res.status(200).json({ success: true, message: 'Message saved successfully.', filename: filename });
    });
});

// API route to update a message
app.put('/api/contact/:filename', (req, res) => {
    const { name, service, email, message } = req.body;
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'messages', filename);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Message file not found' });
    }

    const textContent = `Name: ${name}\nEmail: ${email}\nService: ${service}\nMessage: ${message}\n------------------------\n`;

    fs.writeFile(filePath, textContent, (err) => {
        if (err) {
            console.error('Error updating file:', err);
            return res.status(500).json({ error: 'Failed to update message' });
        }
        console.log(`Updated message ${filename}`);
        res.status(200).json({ success: true, message: 'Message updated successfully.' });
    });
});

// API route to delete a message
app.delete('/api/contact/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, 'messages', filename);

    if (fs.existsSync(filePath)) {
        fs.unlink(filePath, (err) => {
            if (err) {
                console.error('Error deleting file:', err);
                return res.status(500).json({ error: 'Failed to delete message' });
            }
            console.log(`Deleted message ${filename}`);
            res.status(200).json({ success: true, message: 'Message deleted successfully.' });
        });
    } else {
        res.status(404).json({ error: 'Message file not found' });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
