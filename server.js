const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = './public/uploads';
        if (!fs.existsSync(uploadPath)){
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const imageType = req.body.imageType
        let filename;

        if (imageType === 'profile') {
            filename = 'profile.jpg';
        } else if (imageType === 'project1') {
            filename = 'project1.jpg';
        } else if (imageType === 'project2') {
            filename = 'project2.jpg';
        } else if (imageType === 'project3') {
            filename = 'project3.jpg';
        } else {
            filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        }

        cb(null, filename);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, 
    fileFilter: fileFilter 
});

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/upload', upload.single('profileImage'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Upload Error</title>
                    <meta http-equiv="refresh" content="3;url=/" />
                    <style>body { font-family: Arial; background: #121212; color: white; display: flex; justify-content: center; align-items: center; height: 100vh; } .error {background: #ff4444; padding: 20px; border-radius: 5px; }</style>
                </head>
                <body>
                    <div class="error">
                        <h2>Upload error</h2>
                        <p>No file was selected for upload.</p>
                        <p>Redirecting in 5 seconds...</p>
                        <a href="/" style="color: white;">Return to Portfolio</a>
                    </div>
                </body>
                </html>
            `);
        }
        
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Upload Successful</title>
                <meta http-equiv="refresh" content="3;url=/" />
                <style>
                    body { 
                        font-family: Arial; 
                        background: #121212; 
                        color: white; 
                        display: flex; 
                        justify-content: center; 
                        align-items: center; 
                        height: 100vh;
                        margin: 0;
                    }
                    
                    .message {
                        text-align: center;
                        padding: 30px;
                        border: 2px solid #bb86fc;
                        border-radius: 10px;
                        background-color: #1e1e1e;
                        max-width: 500px;
                    }
                    
                    .success {
                        background: #4CAF50; 
                    }

                    a {
                        color: #bb86fc;
                        text-decoration: none;
                        display: inline-block;
                        margin-top: 15px;
                        padding 10px 20px;
                        border: 1px solid #bb86fc;
                        border-radius: 5px;
                        transition: all 0.3s ease;
                    }
                    
                    a:hover { 
                        background: #bb86fc; 
                        color: #121212;
                    }
                </style>
            </head>
            <body>
                <div class="message">
                    <h2 class="success">✓ Image Uploaded Successfully!</h2>
                    <p><strong>File:</strong> ${req.file.originalname}</p>
                    <p><strong>Type:</strong> ${req.body.imageType}</p>
                    <p><strong>Size:</strong> ${(req.file.size / 1024).toFixed(2)} KB</p>
                    <p>Redirecting in 3 seconds...</p>
                    <a href="/">Return to Portfolio</a>
                </div>
            </body>
            </html>
        `);
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).send('Internal Server Error during upload.');
    }
});

app.use((err, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Upload Error</title>
                    <style>
                        body { 
                            font-family: Arial; 
                            background: #121212; 
                            color: white; 
                            display: flex; 
                            justify-content: center; 
                            align-items: center; 
                            height: 100vh; 
                        } 
                        .error {
                            background: #ff4444; 
                            padding: 20px; 
                            border-radius: 5px; 
                        }
                    </style>
                </head>
                <body>
                    <div class="error">
                        <h2>File too large</h2>
                        <p>Please select an image smaller than 10MB.</p>
                        <a href="/" style="color: white;">Return to Portfolio</a>
                    </div>
                </body>
                </html>
            `);
        }
    }

    if (error.message === 'Only image files are allowed!') {
        return res.status(400).send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Upload Error</title>
                <style>
                    body {
                        font-family: Arial;
                        background: #121212;
                        color: white;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        height: 100vh;
                        margin: 0;
                    }
                    
                    .error {
                        background: #ff4444; 
                        padding: 20px; 
                        border-radius: 5px; 
                    }
                <style>
            </head>
            <body>
                <div class="error">
                    <h2>Invalid file type</h2>
                    <p>Only image files (JPEG, PNG, GIF, etc.) are allowed.</p>
                    <a href="/" style="color: white;">Return to Portfolio</a>
                </div>
            </body>
            </html>
        `);
    }

    res.status(500).send('Something went wrong!');
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(` Static files served from: ${path.join(__dirname, 'public')}`);
    console.log(` Upload directory: ${path.join(__dirname, 'public', 'uploads')}`);
    console.log(' To stop the server, press Ctrl+C');

});

module.exports = app;