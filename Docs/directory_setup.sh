# Create the required directory structure
mkdir -p config
mkdir -p models
mkdir -p routes
mkdir -p middleware
mkdir -p controllers
mkdir -p views
mkdir -p public/css
mkdir -p public/js
mkdir -p public/images
mkdir -p uploads/documents
mkdir -p uploads/exports
mkdir -p uploads/temp
mkdir -p logs

# Windows equivalent:
# mkdir config
# mkdir models
# mkdir routes
# mkdir middleware
# mkdir controllers
# mkdir views
# mkdir public\css
# mkdir public\js
# mkdir public\images
# mkdir uploads\documents
# mkdir uploads\exports
# mkdir uploads\temp
# mkdir logs

echo "Directory structure created successfully!"
echo ""
echo "Your project structure should now look like this:"
echo "document-analytics-platform/"
echo "├── config/"
echo "│   └── passport.js"
echo "├── models/"
echo "│   └── User.js"
echo "├── routes/"
echo "├── middleware/"
echo "├── controllers/"
echo "├── views/"
echo "├── public/"
echo "│   ├── css/"
echo "│   ├── js/"
echo "│   └── images/"
echo "├── uploads/"
echo "│   ├── documents/"
echo "│   ├── exports/"
echo "│   └── temp/"
echo "├── logs/"
echo "├── app.js"
echo "├── package.json"
echo "└── .env"