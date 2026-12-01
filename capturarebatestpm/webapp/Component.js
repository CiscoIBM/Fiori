sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/alen/sd/capturarebatestpm/model/models",
    "sap/ui/model/json/JSONModel"
], (UIComponent, models, JSONModel) => {
    "use strict";

    return UIComponent.extend("com.alen.sd.capturarebatestpm.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            var oConfigModel = new JSONModel();
            oConfigModel.loadData("../model/fieldConfig.json");

            oConfigModel.attachRequestFailed(function() {
                console.warn("⚠️ No se pudo cargar fieldConfig.json, usando configuración inline");
                var oDefaultConfig = {
    "fieldConfig": {
        "A602": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": true, "enabled": true, "required": true },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": true, "enabled": true, "required": true },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A604": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": true, "enabled": true, "required": true },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": true, "enabled": true, "required": true },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": true, "enabled": true, "required": true },
            "PRODH1": { "visible": true, "enabled": true, "required": true },
            "PRODH2": { "visible": true, "enabled": true, "required": true },
            "PRODH3": { "visible": true, "enabled": true, "required": true },
            "ZZ1_CAMPANIAID_PCI": { "visible": false, "enabled": false, "required": false },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A606": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": true, "enabled": true, "required": true },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": true, "enabled": true, "required": true },
            "PRODH2": { "visible": true, "enabled": true, "required": true },
            "PRODH3": { "visible": true, "enabled": true, "required": true },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A608": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": true, "enabled": true, "required": true },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": true, "enabled": true, "required": true },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A610": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": true, "enabled": true, "required": true },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A612": {
            "HIENR": { "visible": true, "enabled": true, "required": true },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": true, "enabled": true, "required": true },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A614": {
            "HIENR": { "visible": true, "enabled": true, "required": true },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": true, "enabled": true, "required": true },
            "PRODH1": { "visible": true, "enabled": true, "required": true },
            "PRODH2": { "visible": true, "enabled": true, "required": true },
            "PRODH3": { "visible": true, "enabled": true, "required": true },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A616": {
            "HIENR": { "visible": true, "enabled": true, "required": true },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": true, "enabled": true, "required": true },
            "PRODH2": { "visible": true, "enabled": true, "required": true },
            "PRODH3": { "visible": true, "enabled": true, "required": true },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A618": {
            "HIENR": { "visible": true, "enabled": true, "required": true },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A620": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": false, "enabled": false, "required": false },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": true, "enabled": true, "required": true },
            "PRODH2": { "visible": true, "enabled": true, "required": true },
            "PRODH3": { "visible": true, "enabled": true, "required": true },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": false, "enabled": false, "required": false }
        },
        "A622": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": true, "enabled": true, "required": true },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": true, "enabled": true, "required": true }
        },
        "A624": {
            "HIENR": { "visible": false, "enabled": false, "required": false },
            "KUNNR": { "visible": false, "enabled": false, "required": false },
            "SPART": { "visible": true, "enabled": true, "required": true },
            "VKORG": { "visible": true, "enabled": true, "required": true },
            "VTWEG": { "visible": true, "enabled": true, "required": true },
            "ZZ1_TPMID_PCI": { "visible": true, "enabled": true, "required": false },
            "CMPGN_ID": { "visible": false, "enabled": false, "required": false },
            "MATNR": { "visible": true, "enabled": true, "required": true },
            "MVGR1": { "visible": false, "enabled": false, "required": false },
            "PRODH1": { "visible": false, "enabled": false, "required": false },
            "PRODH2": { "visible": false, "enabled": false, "required": false },
            "PRODH3": { "visible": false, "enabled": false, "required": false },
            "ZZ1_CAMPANIAID_PCI": { "visible": true, "enabled": true, "required": true },
            "KFRST": { "visible": true, "enabled": true, "required": true }
        }
    }
};
                oConfigModel.setData(oDefaultConfig);
            });

            this.setModel(oConfigModel, "configModel");

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // enable routing
            this.getRouter().initialize();
        }
    });
});