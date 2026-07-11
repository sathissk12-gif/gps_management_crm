module.exports = function(app, controller) {
    app.get("/get-software-list", controller.getAll);
    app.post("/save-software", controller.save);
};
