module.exports = function(app, controller) {
    app.post("/save-sale", controller.saveSale);
};
