/*global QUnit*/

sap.ui.define([
	"com/alen/sd/capturarebatesibp/capturarebatesibp/controller/InitialView1.controller"
], function (Controller) {
	"use strict";

	QUnit.module("InitialView1 Controller");

	QUnit.test("I should test the InitialView1 controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
