module.exports = function(app, controller) {
    app.get("/get-renewal-alerts", controller.alerts);
};
