sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library",
    "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator"
], (Controller, JSONModel, MessageBox, MessageToast, Fragment, Spreadsheet, exportLibrary, Filter, FilterOperator) => {
    "use strict";
    var EdmType = exportLibrary.EdmType;
    return Controller.extend("com.alen.sd.capturarebatestpm.controller.InitialView", {
        onInit() {
            var oViewModel = new JSONModel({
                header: {
                    HIENR: "",
                    KUNNR: "",
                    SPART: "",
                    VKORG: "",
                    VTWEG: "",
                    ZZ1_TPMID_PCI: "",
                    ZDE_CLAVESAP: ""
                },
                detalle: [],
                secuencia: ""
            });
            this.getView().setModel(oViewModel, "viewModel");

            /*var oConfigModel = new JSONModel();
            oConfigModel.loadData("../model/fieldConfig.json");
            this.getView().setModel(oConfigModel, "configModel");*/

            var oCombo = this.byId("inputKUNNR");

            // El filtrado lo hace el backend
            oCombo.setFilterFunction(function () { return true; });

            // Evento nativo del DOM (burbujea desde el <input> interno)
            oCombo.attachBrowserEvent("input", function (oEvent) {
                this._onCustomerType(oCombo, (oEvent.target.value || "").trim());
            }.bind(this));



        },
        onVigenciaChange: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            if (!oSelectedItem) {
                return;
            }
            var sKey = oSelectedItem.getKey();
            this._calculateDates(sKey);
        },
        _calculateDates: function (sPeriodo) {
            var oDateFromElem = this.byId("dpDateFrom");
            var oDateToElem   = this.byId("dpDateTo");

            // ── Modo LIBRE: el usuario ingresa las fechas manualmente ──────────────
            if (sPeriodo === "LIBRE") {
                if (oDateFromElem) {
                    oDateFromElem.setEnabled(true);
                    oDateFromElem.setEditable(true);
                }
                if (oDateToElem) {
                    oDateToElem.setEnabled(true);
                    oDateToElem.setEditable(true);
                }
                MessageToast.show("Ingrese las fechas manualmente");
                return;
            }

            // ── Resto de periodos: deshabilitar edición manual ─────────────────────
            if (oDateFromElem) {
                oDateFromElem.setEnabled(false);
                oDateFromElem.setEditable(false);
            }
            if (oDateToElem) {
                oDateToElem.setEnabled(false);
                oDateToElem.setEditable(false);
            }

            // ── Fecha de inicio: DÍA ACTUAL (no primer día del mes) ───────────────
            var oDateFrom = new Date();
            oDateFrom.setHours(0, 0, 0, 0); // Limpiar horas

            // ── Fecha de fin según el periodo ──────────────────────────────────────
            var oDateTo = new Date(oDateFrom);

            switch (sPeriodo) {
                case "MENSUAL":
                    // Día actual + 1 mes, retroceder 1 día
                    //oDateTo.setMonth(oDateTo.getMonth() + 1);
                    //oDateTo.setDate(oDateTo.getDate() - 1);
                    oDateTo.setMonth(oDateTo.getMonth() + 1, 0);
                    break;

                case "BIMESTRAL":
                    // Día actual + 2 meses, retroceder 1 día
                    oDateTo.setMonth(oDateTo.getMonth() + 2);
                    oDateTo.setDate(oDateTo.getDate() - 1);
                    break;

                case "TRIMESTRAL":
                    // Día actual + 3 meses, retroceder 1 día
                    oDateTo.setMonth(oDateTo.getMonth() + 3);
                    oDateTo.setDate(oDateTo.getDate() - 1);
                    break;

                case "SEMESTRAL":
                    // Día actual + 6 meses, retroceder 1 día
                    oDateTo.setMonth(oDateTo.getMonth() + 6);
                    oDateTo.setDate(oDateTo.getDate() - 1);
                    break;

                case "ANUAL":
                    // Día actual + 12 meses, retroceder 1 día
                    oDateTo.setMonth(oDateTo.getMonth() + 12);
                    oDateTo.setDate(oDateTo.getDate() - 1);
                    break;

                default:
                    MessageToast.show("Periodo no válido");
                    return;
            }

            // ── Actualizar los DatePicker ──────────────────────────────────────────
            oDateFromElem.setDateValue(oDateFrom);
            oDateToElem.setDateValue(oDateTo);

            MessageToast.show("Fechas calculadas automáticamente");
        },
        onTipoCondicionChange: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            if (oSelectedItem) {
                var sTipoCondicion = oSelectedItem.getKey();
                this.getView().getModel("viewModel").setProperty("/header/ZDE_CLAVESAP", sTipoCondicion);
                this.getView().byId("cbTipoCondicion").setValueState(sap.ui.core.ValueState.None);
                // Abrir popup con lista desplegable
                this._openCondicionPopup(sTipoCondicion);
            }
        },

        onTipoCapturaChange: function (oEvent){
            var oSelectedItem = oEvent.getParameter("selectedItem").getKey();
            if (oSelectedItem == '01' || oSelectedItem == '02') {
                this.getView().byId("hbPEP").setVisible(false);
                this.getView().byId("pDesglose").setVisible(false);
                this.getView().byId("btnDesglose").setVisible(false);
            }else if (oSelectedItem == '03') {
                this.getView().byId("hbPEP").setVisible(true);
                this.getView().byId("pDesglose").setVisible(true);
                this.getView().byId("btnDesglose").setVisible(true);
            }
        },

        onDesglose: function (){
            var oViewModel = this.getView().getModel("viewModel");
            var aDetalle = oViewModel.getProperty("/detalle");
            
            if (aDetalle.length === 0) {
                MessageBox.error("No hay datos de detalle para enviar");
                return;
            }

            var lv_DATEFROM =   this.byId("dpDateFrom").getValue();
            var lv_DATETO =  this.byId("dpDateTo").getValue();
            var lv_kunnr = this.byId("inputKUNNR").getSelectedKey();
            var aBatchDocuments = aDetalle.map(function (oDoc) {
                return { 
                    KUNNR: lv_kunnr,
                    MVGR1: oDoc.MVGR1,
                    PRHEND: oDoc.PRODH1 + oDoc.PRODH2 + oDoc.PRODH3,
                    KBETR: oDoc.KBETR,
                    DATEFROM:  lv_DATEFROM,
                    DATETO:  lv_DATETO
                };
            });

            var JsonReq = JSON.stringify( aBatchDocuments);
            
            this.getView().setBusy(true);
            // Obtener el modelo OData
            var oModel = this.getView().getModel();
            // Realizar POST
            oModel.callFunction("/CalculateAmount", {
                method: "POST",
                urlParameters: {
                    JsonReq: JsonReq
                },
                success: function (oData, response) {
                    this.getView().setBusy(false);
                    //console.log(oData);
                    const oDesglose = (oData.results || []).map((oResult) =>
                        JSON.parse(oResult.JsonRes)
                    );

                    const oDesgloseModel = new sap.ui.model.json.JSONModel({
                        desglose: oDesglose
                    });

                    this.getView().setModel(oDesgloseModel, "desglose");

                    //console.log(this.getView().getModel('desglose'));
                }.bind(this),
                error: function (oError) {
                    this.getView().setBusy(false);
                    var sErrorMsg = "Error al enviar los datos";
                    try {
                        var oErrorResponse = JSON.parse(oError.responseText);
                        if (oErrorResponse.error && oErrorResponse.error.message) {
                            sErrorMsg = oErrorResponse.error.message.value;
                        }
                    } catch (e) {
                        sErrorMsg = oError.message || sErrorMsg;
                    }
                    MessageBox.error(sErrorMsg);
                }.bind(this)
            });
        },

        onValueHelpCondicion: function () {
            var sTipoCondicion = this.getView().getModel("viewModel").getProperty("/header/ZDE_CLAVESAP");
            if (!sTipoCondicion) {
                this.getView().byId("cbTipoCondicion").setValueState(sap.ui.core.ValueState.Error);
                MessageBox.error("Debe seleccionar un tipo de apoyo");
            }else {
                this.getView().byId("cbTipoCondicion").setValueState(sap.ui.core.ValueState.None);
                this._openCondicionPopup(sTipoCondicion);
            }
        },
        _openCondicionPopup: function (sTipoCondicion) {
            var oView = this.getView();

            var oModel = this.getView().getModel(); // Tu modelo OData
            // Crear el binding path con el parámetro
            var sPath = "/getSecuenciaSet('" + sTipoCondicion + "')/Set";

            if (!this._oCondicionDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.alen.sd.capturarebatestpm.view.fragments.DialogConditionFragment",
                    controller: this
                }).then(function (oDialog) {
                    this._oCondicionDialog = oDialog;
                    oView.addDependent(oDialog);
                    this._bindDialogWithParameter(sPath);
                    this._oCondicionDialog.open();
                }.bind(this));
            } else {
                this._bindDialogWithParameter(sPath);
                this._oCondicionDialog.open();
            }
        },
        _bindDialogWithParameter: function(sPath) {
            var oDialog = this._oCondicionDialog;
            // Hacer bind del items aggregation con el path correcto
            oDialog.bindAggregation("items", {
                path: sPath,
                template: new sap.m.StandardListItem({
                    title: "{tabdesc}",
                    description: "{idtable}",
                    type: "Active"
                })
            });
        },
        onCondicionSelect: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            if (oSelectedItem) {
                var sCondicion = oSelectedItem.getDescription() + ' - ' + oSelectedItem.getTitle();
                this.getView().getModel("viewModel").setProperty("/secuencia", sCondicion);

                this._applyFieldConfigurationById(oSelectedItem.getDescription());

                //this._oCondicionDialog.close();
            }
        },
        _applyFieldConfigurationById: function (sType) {
            var oConfigModel = this.getView().getModel("configModel");
            //console.log(oConfigModel.getProperty("/fieldConfig/"));
            if (!oConfigModel) {
                console.error("configModel no está definido");
                return;
            }
            // Obtener configuración del tipo seleccionado
            var oFieldConfig = oConfigModel.getProperty("/fieldConfig/" + sType);
            if (!oFieldConfig) {
                console.error("No existe configuración para el tipo: " + sType);
                return;
            }
            oConfigModel.setProperty("/selectedType", sType);
            if (this.byId("cbTipoCap").getSelectedKey() === '03') {
                switch (sType) {
                    case 'A602':
                        this.getView().byId("pDesglose").setVisible(false);
                        this.getView().byId("btnDesglose").setVisible(false);
                        break;
                    case 'A612':
                        this.getView().byId("pDesglose").setVisible(false);
                        this.getView().byId("btnDesglose").setVisible(false);
                        break;
                    case 'A622':
                        this.getView().byId("pDesglose").setVisible(false);
                        this.getView().byId("btnDesglose").setVisible(false);
                        break;
                    default:
                        this.getView().byId("pDesglose").setVisible(true);
                        this.getView().byId("btnDesglose").setVisible(true);
                }
            }

            this.byId("vbHIENR").setVisible(oFieldConfig.HIENR.visible);
            this.byId("vbKUNNR").setVisible(oFieldConfig.KUNNR.visible);
            this.byId("vbSPART").setVisible(oFieldConfig.SPART.visible);
            this.byId("vbVKORG").setVisible(oFieldConfig.VKORG.visible);
            this.byId("vbVTWEG").setVisible(oFieldConfig.VTWEG.visible);
            this.byId("vbTPMID").setVisible(oFieldConfig.ZZ1_CAMPANIAID_PCI.visible);

            this.byId("ctbCMPGN").setVisible(oFieldConfig.CMPGN_ID.visible);
            this.byId("ctbMATNR").setVisible(oFieldConfig.MATNR.visible);
            this.byId("ctbMVGR1").setVisible(oFieldConfig.MVGR1.visible);
            this.byId("ctbPRODH1").setVisible(oFieldConfig.PRODH1.visible);
            this.byId("ctbPRODH2").setVisible(oFieldConfig.PRODH2.visible);
            this.byId("ctbPRODH3").setVisible(oFieldConfig.PRODH3.visible);
            this.byId("ctbCAMPID").setVisible(oFieldConfig.ZZ1_CAMPANIAID_PCI.visible);
            this.byId("ctbKFRST").setVisible(oFieldConfig.KFRST.visible);
            
        },
        onCancelCondicionDialog: function () {
            this._oCondicionDialog.close();
        },
        onCargaManual: function () {
            var oView = this.getView();
            var oConfigModel = this.getView().getModel("configModel");
            var oType = oConfigModel.getProperty("/selectedType");
            var oFieldConfig = oConfigModel.getProperty("/fieldConfig/" + oType);

            if (!this._oCargaManualDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.alen.sd.capturarebatestpm.view.fragments.DialogCargaManualFragment",
                    controller: this
                }).then(function (oDialog) {
                    this._oCargaManualDialog = oDialog;
                    oView.addDependent(oDialog);

                    this.byId("inpCMPGN").setVisible(oFieldConfig.CMPGN_ID.visible);
                    this.byId("inpMATNR").setVisible(oFieldConfig.MATNR.visible);
                    this.byId("inpMVGR1").setVisible(oFieldConfig.MVGR1.visible);
                    this.byId("inpPRODH1").setVisible(oFieldConfig.PRODH1.visible);
                    this.byId("inpPRODH2").setVisible(oFieldConfig.PRODH2.visible);
                    this.byId("inpPRODH3").setVisible(oFieldConfig.PRODH3.visible);
                    this.byId("inpCAMPID").setVisible(oFieldConfig.ZZ1_CAMPANIAID_PCI.visible);
                    this.byId("inpKFRST").setVisible(oFieldConfig.KFRST.visible);

                    // Crear modelo temporal para el formulario
                    var oTempModel = new JSONModel({
                        CMPGN_ID: "",
                        MATNR: "",
                        MVGR1: "",
                        PRODH1: "",
                        PRODH2: "",
                        PRODH3: "",
                        ZZ1_CAMPANIAID_PCI: "",
                        KFRST: ""
                    });
                    oDialog.setModel(oTempModel, "tempModel");

                    //Combo Materiales
                    var oComboMat = this.byId("inpMATNR" );

                    // El filtrado lo hace el backend
                    oComboMat.setFilterFunction(function () { return true; });

                    // Evento nativo del DOM (burbujea desde el <input> interno)
                    oComboMat.attachBrowserEvent("input", function (oEvent) {
                        this._onMaterialType(oComboMat, (oEvent.target.value || "").trim());
                    }.bind(this));

                    //Combo Grupo Materiales
                    var oComboMatG = this.byId("inpMVGR1" );

                    // El filtrado lo hace el backend
                    oComboMatG.setFilterFunction(function () { return true; });

                    // Evento nativo del DOM (burbujea desde el <input> interno)
                    oComboMatG.attachBrowserEvent("input", function (oEvent) {
                        this._onMaterialGType(oComboMatG, (oEvent.target.value || "").trim());
                    }.bind(this));

                    this._oCargaManualDialog.open();
                }.bind(this));
            } else {

                this.byId("inpCMPGN").setVisible(oFieldConfig.CMPGN_ID.visible);
                this.byId("inpMATNR").setVisible(oFieldConfig.MATNR.visible);
                this.byId("inpMVGR1").setVisible(oFieldConfig.MVGR1.visible);
                this.byId("inpPRODH1").setVisible(oFieldConfig.PRODH1.visible);
                this.byId("inpPRODH2").setVisible(oFieldConfig.PRODH2.visible);
                this.byId("inpPRODH3").setVisible(oFieldConfig.PRODH3.visible);
                this.byId("inpCAMPID").setVisible(oFieldConfig.ZZ1_CAMPANIAID_PCI.visible);
                this.byId("inpKFRST").setVisible(oFieldConfig.KFRST.visible);

                // Limpiar el formulario
                this._oCargaManualDialog.getModel("tempModel").setData({
                    CMPGN_ID: "",
                    MATNR: "",
                    MVGR1: "",
                    PRODH1: "",
                    PRODH2: "",
                    PRODH3: "",
                    ZZ1_CAMPANIAID_PCI: "",
                    KFRST: ""
                });
                this._oCargaManualDialog.open();
            }


            
        },
        onAgregarManual: function () {
            var oTempModel = this._oCargaManualDialog.getModel("tempModel");
            var lv_waers = this.byId("inpWAERS").getValue();
            var oModel = this.getView().getModel();
            
            if(lv_waers === '%'){
                var oData = oTempModel.getData();

                // Agregar a la tabla
                var oViewModel = this.getView().getModel("viewModel");
                var aDetalle = oViewModel.getProperty("/detalle");
                aDetalle.push(Object.assign({}, oData));
                oViewModel.setProperty("/detalle", aDetalle);
                MessageToast.show("Registro agregado correctamente");
                this._oCargaManualDialog.close();
            }else{

                oModel.read("/getWaers('" + lv_waers + "')/Set", {
                    success: function (oData) {

                        var oData = oTempModel.getData();

                        // Agregar a la tabla
                        var oViewModel = this.getView().getModel("viewModel");
                        var aDetalle = oViewModel.getProperty("/detalle");
                        aDetalle.push(Object.assign({}, oData));
                        oViewModel.setProperty("/detalle", aDetalle);
                        MessageToast.show("Registro agregado correctamente");
                        this._oCargaManualDialog.close();

                    }.bind(this),

                    error: function (oError) {
                        sap.m.MessageBox.error(
                            "No se encontró la moneda"
                        );

                    }.bind(this)
                });
            }
        },
        onCancelarCargaManual: function () {
            this._oCargaManualDialog.close();
        },
        onCargaMasiva: function () {
            var oView = this.getView();
            if (!this._oCargaMasivaDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "com.alen.sd.capturarebatestpm.view.fragments.DialogCargaMasivaFragment",
                    controller: this
                }).then(function (oDialog) {
                    this._oCargaMasivaDialog = oDialog;
                    oView.addDependent(oDialog);
                    this._oCargaMasivaDialog.open();
                }.bind(this));
            } else {
                this._oCargaMasivaDialog.open();
            }
        },
        onDownloadTemplate: function () {
            var aColumns = [
                // Campos de Cabecera
                {
                    label: 'HIENR',
                    property: 'HIENR',
                    type: EdmType.String
                },
                {
                    label: 'KUNNR',
                    property: 'KUNNR',
                    type: EdmType.String
                },
                {
                    label: 'SPART',
                    property: 'SPART',
                    type: EdmType.String
                },
                {
                    label: 'VKORG',
                    property: 'VKORG',
                    type: EdmType.String
                },
                {
                    label: 'VTWEG',
                    property: 'VTWEG',
                    type: EdmType.String
                },
                {
                    label: 'ZZ1_TPMID_PCI',
                    property: 'ZZ1_TPMID_PCI',
                    type: EdmType.String
                },
                // Campos de Detalle
                {
                    label: 'CMPGN_ID',
                    property: 'CMPGN_ID',
                    type: EdmType.String
                },
                {
                    label: 'MATNR',
                    property: 'MATNR',
                    type: EdmType.String
                },
                {
                    label: 'MVGR1',
                    property: 'MVGR1',
                    type: EdmType.String
                },
                {
                    label: 'PRODH1',
                    property: 'PRODH1',
                    type: EdmType.String
                },
                {
                    label: 'PRODH2',
                    property: 'PRODH2',
                    type: EdmType.String
                },
                {
                    label: 'PRODH3',
                    property: 'PRODH3',
                    type: EdmType.String
                },
                {
                    label: 'ZZ1_CAMPANIAID_PCI',
                    property: 'ZZ1_CAMPANIAID_PCI',
                    type: EdmType.String
                },
                {
                    label: 'KFRST',
                    property: 'KFRST',
                    type: EdmType.String
                },
                {
                    label: 'KBETR',
                    property: 'KBETR',
                    type: EdmType.String
                },
                {
                    label: 'WAERS',
                    property: 'WAERS',
                    type: EdmType.String
                }
            ];
            // Datos de ejemplo (template)
            var aTemplateData = [
                {
                    // Campos de Cabecera
                    HIENR: '0000000001',
                    KUNNR: '0000100001',
                    SPART: '01',
                    VKORG: '1000',
                    VTWEG: '10',
                    ZZ1_TPMID_PCI: 'TPM001',
                    // Campos de Detalle
                    CMPGN_ID: 'CAMP001',
                    MATNR: '000000000000100001',
                    MVGR1: 'M01',
                    PRODH1: '000000000000000001',
                    PRODH2: '000000000000000002',
                    PRODH3: '000000000000000003',
                    ZZ1_CAMPANIAID_PCI: 'CAMPID001',
                    KFRST: 'KFRST001',
                    KBETR: '20.00',
                    WAERS: 'MXN'
                },
                {
                    // Campos de Cabecera
                    HIENR: '0000000002',
                    KUNNR: '0000100002',
                    SPART: '02',
                    VKORG: '2000',
                    VTWEG: '20',
                    ZZ1_TPMID_PCI: 'TPM002',
                    // Campos de Detalle
                    CMPGN_ID: 'CAMP002',
                    MATNR: '000000000000100002',
                    MVGR1: 'M02',
                    PRODH1: '000000000000000004',
                    PRODH2: '000000000000000005',
                    PRODH3: '000000000000000006',
                    ZZ1_CAMPANIAID_PCI: 'CAMPID002',
                    KFRST: 'KFRST002',
                    KBETR: '20.00',
                    WAERS: 'MXN'
                },
                {
                    // Campos de Cabecera
                    HIENR: '0000000003',
                    KUNNR: '0000100003',
                    SPART: '03',
                    VKORG: '3000',
                    VTWEG: '30',
                    ZZ1_TPMID_PCI: 'TPM003',
                    // Campos de Detalle
                    CMPGN_ID: 'CAMP003',
                    MATNR: '000000000000100003',
                    MVGR1: 'M03',
                    PRODH1: '000000000000000007',
                    PRODH2: '000000000000000008',
                    PRODH3: '000000000000000009',
                    ZZ1_CAMPANIAID_PCI: 'CAMPID003',
                    KFRST: 'KFRST003',
                    KBETR: '20.00',
                    WAERS: 'MXN'
                }
            ];
            var oSettings = {
                workbook: {
                    columns: aColumns,
                    hierarchyLevel: 'Level'
                },
                dataSource: aTemplateData,
                fileName: 'Template de Rebates TPM.xlsx',
                worker: false
            };
            var oSheet = new Spreadsheet(oSettings);
            oSheet.build().finally(function () {
                oSheet.destroy();
                MessageToast.show("Template descargado exitosamente");
            });
        },
        onFileChange: function (oEvent) {
            var oFileUploader = oEvent.getSource();
            var file = oEvent.getParameter("files")[0];
            if (!file) {
                return;
            }
            // Validar que sea un archivo Excel
            var sFileName = file.name;
            var sFileExtension = sFileName.split('.').pop().toLowerCase();
            if (sFileExtension !== 'xlsx' && sFileExtension !== 'xls') {
                MessageBox.error("Por favor seleccione un archivo Excel válido (.xlsx o .xls)");
                oFileUploader.clear();
                return;
            }
            this._file = file;
        },
        onUploadExcel: function () {
            if (!this._file) {
                MessageBox.error("Por favor seleccione un archivo Excel");
                return;
            }
            var that = this;
            var reader = new FileReader();
            reader.onload = function (e) {
                var data = new Uint8Array(e.target.result);
                var workbook = XLSX.read(data, { type: 'array' });
                // Leer la primera hoja
                var firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                var jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                if (jsonData.length < 2) {
                    MessageBox.error("El archivo Excel está vacío o no tiene datos");
                    return;
                }
                // Procesar datos
                that._processExcelData(jsonData);
            };
            reader.readAsArrayBuffer(this._file);
        },
        _processExcelData: function (jsonData) {
            var oViewModel = this.getView().getModel("viewModel");
            var headers = jsonData[0];
            // Mapeo de columnas esperadas
            var expectedHeaders = {
                "HIENR": -1,
                "KUNNR": -1,
                "SPART": -1,
                "VKORG": -1,
                "VTWEG": -1,
                "ZZ1_TPMID_PCI": -1,
                "CMPGN_ID": -1,
                "MATNR": -1,
                "MVGR1": -1,
                "PRODH1": -1,
                "PRODH2": -1,
                "PRODH3": -1,
                "ZZ1_CAMPANIAID_PCI": -1,
                "KFRST": -1,
                "KBETR": -1,
                "WAERS": -1
            };
            // Encontrar índices de las columnas
            headers.forEach(function (header, index) {
                if (expectedHeaders.hasOwnProperty(header)) {
                    expectedHeaders[header] = index;
                }
            });
            // Validar que todas las columnas estén presentes
            var missingColumns = [];
            for (var col in expectedHeaders) {
                if (expectedHeaders[col] === -1) {
                    missingColumns.push(col);
                }
            }
            if (missingColumns.length > 0) {
                MessageBox.error("Faltan las siguientes columnas en el Excel: " + missingColumns.join(", "));
                return;
            }
            // Procesar datos de cabecera (primera fila de datos)
            /*if (jsonData.length > 1) {
                var firstRow = jsonData[1];
                var headerData = {
                    HIENR: firstRow[expectedHeaders.HIENR] || "",
                    KUNNR: firstRow[expectedHeaders.KUNNR] || "",
                    SPART: firstRow[expectedHeaders.SPART] || "",
                    VKORG: firstRow[expectedHeaders.VKORG] || "",
                    VTWEG: firstRow[expectedHeaders.VTWEG] || "",
                    ZZ1_TPMID_PCI: firstRow[expectedHeaders.ZZ1_TPMID_PCI] || ""
                };
                oViewModel.setProperty("/header", headerData);
            }*/
            // Procesar datos de detalle
            var aDetalle = [];
            for (var i = 1; i < jsonData.length; i++) {
                var row = jsonData[i];
                // Validar que la fila no esté vacía
                if (!row || row.length === 0) {
                    continue;
                }
                var detalleItem = {
                    ZDE_IDCAPTURA: this.byId("cbTipoCap").getSelectedKey(),
                    DATEFROM: this.byId("dpDateFrom").getValue(),
                    DATETO: this.byId("dpDateTo").getValue(),
                    TCOND: this.byId("cbTipoCondicion").getSelectedKey(),
                    NAPP: this.byId("inputCondicionSeleccionada").getValue(),
                    HIENR: this.byId("inputHIENR").getValue(),
                    KUNNR: this.byId("inputKUNNR").getValue(),
                    SPART: this.byId("inputSPART").getValue(),
                    VKORG: this.byId("inputVKORG").getValue(),
                    VTWEG: this.byId("inputVTWEG").getValue(),
                    ZZ1_TPMID_PCI: this.byId("inputZZ1_TPMID_PCI").getValue(),
                    CMPGN_ID: this._convertToString(row[expectedHeaders.CMPGN_ID]),
                    MATNR: this._convertToString(row[expectedHeaders.MATNR]),
                    MVGR1: this._convertToString(row[expectedHeaders.MVGR1]),
                    PRODH1: this._convertToString(row[expectedHeaders.PRODH1]),
                    PRODH2: this._convertToString(row[expectedHeaders.PRODH2]),
                    PRODH3: this._convertToString(row[expectedHeaders.PRODH3]),
                    ZZ1_CAMPANIAID_PCI: this._convertToString(row[expectedHeaders.ZZ1_CAMPANIAID_PCI]),
                    KFRST: this._convertToString(row[expectedHeaders.KFRST]),
                    KBETR: this._convertToString(row[expectedHeaders.KBETR]),
                    WAERS: this._convertToString(row[expectedHeaders.WAERS])
                };
                aDetalle.push(detalleItem);
            }
            // Agregar al modelo
            var currentDetalle = oViewModel.getProperty("/detalle");
            oViewModel.setProperty("/detalle", currentDetalle.concat(aDetalle));
            MessageToast.show(aDetalle.length + " registros cargados correctamente");
            this._oCargaMasivaDialog.close();
            // Limpiar el file uploader
            this._file = null;
            var oFileUploader = this.byId("fileUploader");
            if (oFileUploader) {
                oFileUploader.clear();
            }
        },
        _convertToString: function (value) {
            if (value === null || value === undefined) {
                return "";
            }
            return String(value);
        },
        onCancelarCargaMasiva: function () {
            this._oCargaMasivaDialog.close();
            this._file = null;
            var oFileUploader = this.byId("fileUploader");
            if (oFileUploader) {
                oFileUploader.clear();
            }
        },
        onEnviar: function () {
            var oViewModel = this.getView().getModel("viewModel");
            //var oHeader = oViewModel.getProperty("/header");
            var aDetalle = oViewModel.getProperty("/detalle");
            //var aDesglose = this.getView().getModel('desglose').getProperty("/desglose");
            // Validar que haya datos de detalle

            if (this.byId("cbTipoCap").getSelectedKey() === '03') {
                
                switch (this.byId("inputCondicionSeleccionada").getValue().substring(4,0)) {
                    case 'A602':
                    case 'A612':
                    case 'A622':
                        if (aDetalle.length === 0) {
                            MessageBox.error("No hay datos de detalle para enviar");
                            return;
                        }
                        break;
                    default:
                        var aDesglose = this.getView().getModel('desglose').getProperty("/desglose");
                        if (aDesglose.length === 0) {
                            MessageBox.error("No hay datos de desglose para enviar");
                            return;
                        }    
                }
            }else {
                if (aDetalle.length === 0) {
                    MessageBox.error("No hay datos de detalle para enviar");
                    return;
                }
            }

            var lv_ZDE_IDCAPTURA = this.byId("cbTipoCap").getSelectedKey();
            var lv_DATEFROM =   this.byId("dpDateFrom").getValue();
            var lv_DATETO =  this.byId("dpDateTo").getValue();
            var lv_TCOND = this.byId("cbTipoCondicion").getSelectedKey();
            var lv_NAPP = this.byId("inputCondicionSeleccionada").getValue();
            var lv_auart = this.byId("inputAUART").getValue();
            var lv_augru = this.byId("inputAUGRU").getValue();
            var lv_PSPNR = this.byId("inputPSPNR").getValue();

            var lv_HIENR = this.byId("inputHIENR").getValue();
            var lv_KUNNR = this.byId("inputKUNNR").getSelectedKey();
            var lv_SPART = this.byId("inputSPART").getSelectedKey();
            var lv_VKORG = this.byId("inputVKORG").getSelectedKey();
            var lv_VTWEG = this.byId("inputVTWEG").getSelectedKey();
            var lv_TPMID = this.byId("inputZZ1_TPMID_PCI").getValue();

            if (!this._validateRequiredFields(lv_NAPP.substring(0,4) )) {
                return; // Hay campos vacíos → se detiene
            }

            if (this.byId("cbTipoCap").getSelectedKey() === '03') {
                switch (this.byId("inputCondicionSeleccionada").getValue().substring(4,0)) {
                    case 'A602':
                    case 'A612':
                    case 'A622':
                        // Preparar payload
                        var aBatchDocuments = aDetalle.map(function (oDoc) {
                                return {
                                        ZDE_IDCAPTURA: lv_ZDE_IDCAPTURA,
                                        DATEFROM:  lv_DATEFROM,
                                        DATETO:  lv_DATETO,
                                        TCOND: lv_TCOND,
                                        NAPP: lv_NAPP,
                                        AUGRU: lv_augru,
                                        AUART: lv_auart,
                                        PSPNR: lv_PSPNR,
                                        HIENR: lv_HIENR,
                                        KUNNR: lv_KUNNR,
                                        SPART: lv_SPART,
                                        VKORG: lv_VKORG,
                                        VTWEG: lv_VTWEG,
                                        ZZ1_TPMID_PCI: lv_TPMID,
                                        //CMPGN_ID: oDoc.CMPGN_ID,
                                        MATNR: oDoc.material,
                                        MVGR1: oDoc.variante,
                                        PRODH1: oDoc.marca,
                                        PRODH2: oDoc.extension,
                                        PRODH3: oDoc.tamano,
                                        //ZZ1_CAMPANIAID_PCI: oDoc.ZZ1_CAMPANIAID_PCI,
                                        //KFRST: oDoc.KFRST,
                                        KBETR: oDoc.grossamount,
                                        //WAERS: oDoc.WAERS
                                    };
                                });
                        break;
                    default:
                        var aBatchDocuments = aDesglose.map(function (oDoc) {
                                return {
                                        ZDE_IDCAPTURA: lv_ZDE_IDCAPTURA,
                                        DATEFROM:  lv_DATEFROM,
                                        DATETO:  lv_DATETO,
                                        TCOND: lv_TCOND,
                                        NAPP: lv_NAPP,
                                        AUGRU: lv_augru,
                                        AUART: lv_auart,
                                        PSPNR: lv_PSPNR,
                                        HIENR: lv_HIENR,
                                        KUNNR: lv_KUNNR,
                                        SPART: lv_SPART,
                                        VKORG: lv_VKORG,
                                        VTWEG: lv_VTWEG,
                                        ZZ1_TPMID_PCI: lv_TPMID,
                                        CMPGN_ID: oDoc.CMPGN_ID,
                                        MATNR: oDoc.MATNR,
                                        MVGR1: oDoc.MVGR1,
                                        PRODH1: oDoc.PRODH1,
                                        PRODH2: oDoc.PRODH2,
                                        PRODH3: oDoc.PRODH3,
                                        ZZ1_CAMPANIAID_PCI: oDoc.ZZ1_CAMPANIAID_PCI,
                                        KFRST: oDoc.KFRST,
                                        KBETR: oDoc.KBETR,
                                        WAERS: oDoc.WAERS
                                    };
                                });   
                }
            }else {
                // Preparar payload
           var aBatchDocuments = aDetalle.map(function (oDoc) {
                return {
                        ZDE_IDCAPTURA: lv_ZDE_IDCAPTURA,
                        DATEFROM:  lv_DATEFROM,
                        DATETO:  lv_DATETO,
                        TCOND: lv_TCOND,
                        NAPP: lv_NAPP,
                        AUGRU: lv_augru,
                        AUART: lv_auart,
                        PSPNR: lv_PSPNR,
                        HIENR: lv_HIENR,
                        KUNNR: lv_KUNNR,
                        SPART: lv_SPART,
                        VKORG: lv_VKORG,
                        VTWEG: lv_VTWEG,
                        ZZ1_TPMID_PCI: lv_TPMID,
                        CMPGN_ID: oDoc.CMPGN_ID,
                        MATNR: oDoc.MATNR,
                        MVGR1: oDoc.MVGR1,
                        PRODH1: oDoc.PRODH1,
                        PRODH2: oDoc.PRODH2,
                        PRODH3: oDoc.PRODH3,
                        ZZ1_CAMPANIAID_PCI: oDoc.ZZ1_CAMPANIAID_PCI,
                        KFRST: oDoc.KFRST,
                        KBETR: oDoc.KBETR,
                        WAERS: oDoc.WAERS
                    };
                });
            }

            
            //var oPayload = {
             var JsonReq = JSON.stringify( aBatchDocuments);
            //};
            // Mostrar busy indicator
            this.getView().setBusy(true);
            // Obtener el modelo OData
            var oModel = this.getView().getModel();
            // Realizar POST
            //oModel.create("/ProcessBatchTPM", oPayload, {
            oModel.callFunction("/ProcessBatchTPM", {
                method: "POST",
                urlParameters: {
                    JsonReq: JsonReq
                },
                success: function (oData, response) {
                    this.getView().setBusy(false);

                    aDetalle.forEach(function (oDoc, index) {
                        var sSapMessage = response.headers["sap-message"];
                        var oSapMessage = JSON.parse(sSapMessage);
                        //console.log("SAP Message for document " + (index + 1) + ":", oSapMessage);

                        oDoc.status = oSapMessage["message"].substring(2) ; //oSapMessage["severity"] + ": " + oSapMessage["message"] ;
                            if (oSapMessage["severity"] === "info") {
                                //oDoc.statusState = "Success";
                                //oDoc.documentNumber = oSapMessage["message"] || "";
                                //iSuccess++;
                                MessageBox.success("Documentos creados: " + oSapMessage["message"], {
                                    onClose: function () {
                                        
                                    }.bind(this)
                                });
                                this.onLimpiar();
                            } else {
                                //oDoc.statusState = "Error";
                                //iError++;
                                MessageBox.error( oSapMessage["message"], {
                                    onClose: function () {
                                        this.onLimpiar();
                                    }.bind(this)
                                });
                            }
                    });

                    
                }.bind(this),
                error: function (oError) {
                    this.getView().setBusy(false);
                    var sErrorMsg = "Error al enviar los datos";
                    try {
                        var oErrorResponse = JSON.parse(oError.responseText);
                        if (oErrorResponse.error && oErrorResponse.error.message) {
                            sErrorMsg = oErrorResponse.error.message.value;
                        }
                    } catch (e) {
                        sErrorMsg = oError.message || sErrorMsg;
                    }
                    MessageBox.error(sErrorMsg);
                }.bind(this)
            });
        },
        onLimpiar: function () {
            MessageBox.confirm("¿Está seguro que desea limpiar todos los datos?", {
                title: "Confirmar",
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        // Limpiar modelo
                        var oViewModel = this.getView().getModel("viewModel");
                        oViewModel.setData({
                            header: {
                                HIENR: "",
                                KUNNR: "",
                                SPART: "",
                                VKORG: "",
                                VTWEG: "",
                                ZZ1_TPMID_PCI: "",
                                tipoCondicion: ""
                            },
                            detalle: [],
                            secuencia: ""
                        });
                        // Limpiar ComboBox
                        var oComboBox = this.byId("cbTipoCondicion");
                        if (oComboBox) {
                            oComboBox.setSelectedKey("");
                        }
                        MessageToast.show("Datos limpiados correctamente");
                    }
                }.bind(this)
            });
        },
        onDeleteItem: function (oEvent) {
            var oList = oEvent.getSource();
            var oItem = oEvent.getParameter("listItem");
            var sPath = oItem.getBindingContext("viewModel").getPath();
            var iIndex = parseInt(sPath.split("/").pop());
            var oViewModel = this.getView().getModel("viewModel");
            var aDetalle = oViewModel.getProperty("/detalle");
            aDetalle.splice(iIndex, 1);
            oViewModel.setProperty("/detalle", aDetalle);
            MessageToast.show("Registro eliminado");
        },

        _validateRequiredFields: function (sType) {
            var oConfigModel = this.getView().getModel("configModel");
            //var sType        = oConfigModel.getProperty("/selectedType");
            var oFieldConfig = oConfigModel.getProperty("/fieldConfig/" + sType);

            if (!oFieldConfig) {
                console.error("No existe configuración para el tipo: " + sType);
                return false;
            }

            var aFieldMap = [
                { configKey: "HIENR",            controlId: "inputHIENR",          label: "Jerarquía clien. 01"  },
                { configKey: "KUNNR",            controlId: "inputKUNNR",          label: "Solicitante"           },
                { configKey: "SPART",            controlId: "inputSPART",          label: "Sector"                },
                { configKey: "VKORG",            controlId: "inputVKORG",          label: "Organización ventas"   },
                { configKey: "VTWEG",            controlId: "inputVTWEG",          label: "Canal distribución"    },
                { configKey: "ZZ1_TPMID_PCI",    controlId: "inputZZ1_TPMID_PCI",  label: "TPM Id"               }
            ];

            // ── Validación de campos del Panel "Campos de entrada" ─────────────────
            // Estos son fijos, siempre requeridos independientemente del tipo
            var aFixedFields = [
                { controlId: "cbTipoCap",       label: "Tipo captura"     },
                { controlId: "cbVigencia",      label: "Vigencia"         },
                { controlId: "dpDateFrom",      label: "Fecha inicio"     },
                { controlId: "dpDateTo",        label: "Fecha fin"        },
                { controlId: "cbTipoCondicion", label: "Tipo de Apoyo"    }
            ];

            var bValid       = true;
            var aEmptyFields = [];

            // ── Validar campos fijos ───────────────────────────────────────────────
            aFixedFields.forEach(function (oField) {
                var oControl = this.byId(oField.controlId);
                if (!oControl) {
                    console.warn("Control no encontrado:", oField.controlId);
                    return;
                }

                var bEmpty = this._isControlEmpty(oControl);

                if (bEmpty) {
                    bValid = false;
                    aEmptyFields.push(oField.label);
                    if (typeof oControl.setValueState === "function") {
                        oControl.setValueState(sap.ui.core.ValueState.Error);
                        oControl.setValueStateText("El campo \"" + oField.label + "\" es obligatorio.");
                    }
                } else {
                    if (typeof oControl.setValueState === "function") {
                        oControl.setValueState(sap.ui.core.ValueState.None);
                        oControl.setValueStateText("");
                    }
                }
            }.bind(this));

            // ── Validar campos dinámicos según fieldConfig + sType ─────────────────
            aFieldMap.forEach(function (oField) {
                var oFieldCfg = oFieldConfig[oField.configKey];

                // Limpiar error si el campo no es requerido en este tipo
                if (!oFieldCfg || !oFieldCfg.required) {
                    var oCtrl = this.byId(oField.controlId);
                    if (oCtrl && typeof oCtrl.setValueState === "function") {
                        oCtrl.setValueState(sap.ui.core.ValueState.None);
                    }
                    return;
                }

                var oControl = this.byId(oField.controlId);
                if (!oControl) {
                    console.warn("Control no encontrado:", oField.controlId);
                    return;
                }

                var bEmpty = this._isControlEmpty(oControl);

                if (bEmpty) {
                    bValid = false;
                    aEmptyFields.push(oField.label);
                    if (typeof oControl.setValueState === "function") {
                        oControl.setValueState(sap.ui.core.ValueState.Error);
                        oControl.setValueStateText("El campo \"" + oField.label + "\" es obligatorio.");
                    }
                } else {
                    if (typeof oControl.setValueState === "function") {
                        oControl.setValueState(sap.ui.core.ValueState.None);
                        oControl.setValueStateText("");
                    }
                }
            }.bind(this));

            // ── Mensaje consolidado ────────────────────────────────────────────────
            if (!bValid) {
                sap.m.MessageBox.error(
                    "Los siguientes campos son obligatorios y están vacíos:\n\n• " +
                    aEmptyFields.join("\n• "),
                    {
                        title      : "Campos obligatorios incompletos",
                        styleClass : "sapUiSizeCompact",
                        actions    : [sap.m.MessageBox.Action.CLOSE]
                    }
                );
            }

            return bValid;
        },

        /*onCustomerInput: function (oEvent) {
            var oCombo = oEvent.getSource();
            var sValue = (oEvent.getParameter("value") || "").trim();

            clearTimeout(this._iCustomerTimer);

            this._iCustomerTimer = setTimeout(function () {
                var oBinding = oCombo.getBinding("items");

                if (sValue.length < 2) {
                oBinding.filter([]);
                oBinding.suspend();
                return;
                }

                oBinding.resume();
                oBinding.filter([
                new Filter({
                    filters: [
                    new Filter("CustomerName", FilterOperator.Contains, sValue),
                    new Filter("Customer", FilterOperator.Contains, sValue)
                    ],
                    and: false
                })
                ]);

                // Abrir la lista cuando lleguen los datos
                oBinding.attachEventOnce("dataReceived", function () {
                oCombo.open();
                });
            }.bind(this), 300);
        },*/

        _onCustomerType: function (oCombo, sValue) {
            clearTimeout(this._iCustomerTimer);

            this._iCustomerTimer = setTimeout(function () {
                var oBinding = oCombo.getBinding("items");

                if (sValue.length < 2) {
                oBinding.filter([]);
                oBinding.suspend();
                return;
                }

                oBinding.resume();
                oBinding.filter([
                new Filter({
                    filters: [
                    new Filter("CustomerName", FilterOperator.Contains, sValue),
                    new Filter("Customer", FilterOperator.Contains, sValue)
                    ],
                    and: false
                })
                ]);

                oBinding.attachEventOnce("dataReceived", function () {
                oCombo.open();
                });
            }, 300);
        },

        _onMaterialType: function (oCombo, sValue) {
            clearTimeout(this._iMaterialTimer);

            this._iMaterialTimer = setTimeout(function () {
                var oBinding = oCombo.getBinding("items");

                if (sValue.length < 2) {
                oBinding.filter([]);
                oBinding.suspend();
                return;
                }

                oBinding.resume();
                oBinding.filter([
                new Filter({
                    filters: [
                    new Filter("MaterialName", FilterOperator.Contains, sValue),
                    new Filter("Material", FilterOperator.Contains, sValue)
                    ],
                    and: false
                })
                ]);

                oBinding.attachEventOnce("dataReceived", function () {
                oCombo.open();
                });
            }, 300);
        },

        _onMaterialGType: function (oCombo, sValue) {
            clearTimeout(this._iMaterialTimer);

            this._iMaterialTimer = setTimeout(function () {
                var oBinding = oCombo.getBinding("items");

                if (sValue.length < 2) {
                oBinding.filter([]);
                oBinding.suspend();
                return;
                }

                oBinding.resume();
                oBinding.filter([
                new Filter({
                    filters: [
                    new Filter("MaterialGroupName", FilterOperator.Contains, sValue),
                    new Filter("MaterialGroup", FilterOperator.Contains, sValue)
                    ],
                    and: false
                })
                ]);

                oBinding.attachEventOnce("dataReceived", function () {
                oCombo.open();
                });
            }, 300);
        },

// ── Helper: detecta si un control está vacío ──────────────────────────────
    _isControlEmpty: function (oControl) {
        var sType = oControl.getMetadata().getName();

        switch (sType) {
            case "sap.m.MultiInput":
                return oControl.getTokens().length === 0;

            case "sap.m.MultiComboBox":
                return oControl.getSelectedKeys().length === 0;

            case "sap.m.ComboBox":
            case "sap.m.Select":
                var sKey = oControl.getSelectedKey();
                return !sKey || sKey.trim() === "";

            case "sap.m.DatePicker":
                var sDate = oControl.getValue();
                return !sDate || sDate.trim() === "";

            case "sap.m.Input":
                var sVal = oControl.getValue();
                return !sVal || sVal.trim() === "";

            default:
                console.warn("Tipo de control no reconocido:", sType);
                return false;
        }
    }

    });
});