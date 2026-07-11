module.exports = function(app, controller) {
    app.post("/save-renewal", controller.save);
    app.post("/search-renewal", controller.search);
    app.post("/update-renewal-status", controller.updateStatus);
};
