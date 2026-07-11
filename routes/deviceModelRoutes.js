module.exports = function(app, controller) {
    app.get("/get-device-models", controller.getAll);
    app.post("/save-device-model", controller.save);
};
