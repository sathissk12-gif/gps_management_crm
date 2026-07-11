module.exports = function(app, controller) {
    app.post("/search-customers", controller.search);
    app.post("/create-customer", controller.create);
};
