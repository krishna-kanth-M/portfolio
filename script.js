document.addEventListener('DOMContentLoaded', () => {
    const connectForm = document.getElementById('connectForm');
    const messageDisplaySection = document.getElementById('message-display');
    const feedbackMessage = document.getElementById('feedback-message');

    // Display elements
    const displayName = document.getElementById('display-name');
    const displayEmail = document.getElementById('display-email');
    const displayService = document.getElementById('display-service');
    const displayText = document.getElementById('display-text');

    // Buttons
    const btnUpdate = document.getElementById('btn-update');
    const btnDelete = document.getElementById('btn-delete');
    const btnNew = document.getElementById('btn-new');

    let currentFilename = null;

    if (connectForm) {
        connectForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                name: document.getElementById('name').value,
                service: document.getElementById('service').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            try {
                let url = '/api/contact';
                let method = 'POST';

                if (currentFilename) {
                    url = `/api/contact/${currentFilename}`;
                    method = 'PUT';
                }

                const response = await fetch(url, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const data = await response.json();

                if (response.ok) {
                    if (!currentFilename) {
                        currentFilename = data.filename;
                        feedbackMessage.innerText = 'Message Sent Successfully!';
                    } else {
                        feedbackMessage.innerText = 'Message Updated Successfully!';
                    }

                    // Populate display
                    displayName.innerText = formData.name;
                    displayEmail.innerText = formData.email;
                    displayService.innerText = formData.service;
                    displayText.innerText = formData.message;

                    // Show display section
                    messageDisplaySection.style.display = 'block';

                    // Smooth scroll to display section
                    messageDisplaySection.scrollIntoView({ behavior: 'smooth' });

                } else {
                    alert('Failed to send message: ' + (data.error || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                alert('An error occurred. Check your connection or the server string.');
            }
        });
    }

    if (btnNew) {
        btnNew.addEventListener('click', () => {
            connectForm.reset();
            currentFilename = null;
            messageDisplaySection.style.display = 'none';
            document.getElementById('connect').scrollIntoView({ behavior: 'smooth' });
        });
    }

    if (btnUpdate) {
        btnUpdate.addEventListener('click', () => {
            document.getElementById('connect').scrollIntoView({ behavior: 'smooth' });
            // Form already has the previous values, so the user can easily edit them
        });
    }

    if (btnDelete) {
        btnDelete.addEventListener('click', async () => {
            if (!currentFilename) return;

            if (confirm("Are you sure you want to delete this message?")) {
                try {
                    const response = await fetch(`/api/contact/${currentFilename}`, {
                        method: 'DELETE'
                    });

                    if (response.ok) {
                        alert('Message deleted successfully.');
                        connectForm.reset();
                        currentFilename = null;
                        messageDisplaySection.style.display = 'none';
                        document.getElementById('connect').scrollIntoView({ behavior: 'smooth' });
                    } else {
                        alert('Failed to delete message.');
                    }
                } catch (error) {
                    console.error('Error deleting message:', error);
                    alert('An error occurred while deleting.');
                }
            }
        });
    }
});
