const path = require('path');

module.exports = {
    // outputDir: path.resolve(__dirname, '../server/www'),
    devServer: {
        proxy: {
            '/api' : {
                target: 'https://localhost:3000',
                secure: false,
                changeOrigin: true
            }
        }
    }    
};