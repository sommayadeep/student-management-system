module.exports = {
    apps: [{
        name: "student-management-system",
        script: "./backend/server.js",
        watch: true,
        ignore_watch: ["node_modules", "public/uploads", "school.db"], // Don't restart on upload or DB change
        env: {
            NODE_ENV: "development",
        },
        env_production: {
            NODE_ENV: "production",
        }
    }]
};
