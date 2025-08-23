# Solution 1: Use Compatible Version of connect-mongo
# Remove current installations
rm -rf node_modules package-lock.json

# Install compatible version of connect-mongo that works with MongoDB 6.x
npm install connect-mongo@5.1.0

# OR Solution 2: Downgrade MongoDB to match connect-mongo requirements
# Remove current installations
rm -rf node_modules package-lock.json

# Install compatible versions
npm install mongodb@4.17.2 mongoose@7.0.3 connect-mongo@4.6.0

# OR Solution 3: Use latest connect-mongo (recommended)
# Remove current installations
rm -rf node_modules package-lock.json

# Install latest version that supports MongoDB 6.x
npm install connect-mongo@5.1.0 mongodb@6.17.0 mongoose@7.0.3

# Verify installation
node -e "console.log('connect-mongo version:', require('connect-mongo/package.json').version)"