sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library",
    "sap/ui/core/BusyIndicator"
], (Controller, JSONModel, MessageBox, MessageToast, Spreadsheet, exportLibrary, BusyIndicator) => {
    "use strict";
    var EdmType = exportLibrary.EdmType;
    //var XLSX = window.XLSX;
    return Controller.extend("com.alen.fi.aplicacionpagos.apliacionpagos.controller.InitialView", {
        onInit() {
            /*if (!window.XLSX) {
                MessageBox.error("La librería XLSX no está cargada. Por favor recargue la página.");
                console.error("XLSX library not loaded!");
            }*/
            //this._checkXLSXAvailability();
                        // Modelo para la vista
            var oViewModel = new JSONModel({
                recordsCount: 0,
                recordsMessage: "",
                messageType: "Information",
                dataValidated: false,
                busy: false
            });
            this.getView().setModel(oViewModel, "viewModel");
            // Modelo para los documentos
            var oDocumentsModel = new JSONModel({
                documents: []
            });
            this.getView().setModel(oDocumentsModel, "documentsModel");
            // Variable para almacenar el archivo
            this._oFile = null;
        },

        /**
         * Verificar disponibilidad de XLSX
         */
        /*_checkXLSXAvailability: function () {
            var that = this;
            var attempts = 0;
            var maxAttempts = 100;
            var checkInterval = setInterval(function () {
                attempts++;
                if (typeof window.XLSX !== 'undefined' && window.XLSX) {
                    clearInterval(checkInterval);
                    console.log("✓ XLSX library is available", window.XLSX.version);
                    that.getView().getModel("viewModel").setProperty("/xlsxLoaded", true);
                    MessageToast.show("Librería Excel lista");
                } else if (attempts >= maxAttempts) {
                    clearInterval(checkInterval);
                    console.error("✗ XLSX library failed to load after " + maxAttempts + " attempts");
                    MessageBox.error(
                        "No se pudo cargar la librería de Excel. Por favor:\n" +
                        "1. Verifique su conexión a internet\n" +
                        "2. Recargue la página\n" +
                        "3. Limpie el caché del navegador",
                        {
                            title: "Error de Carga"
                        }
                    );
                } else {
                    console.log("Waiting for XLSX library... attempt " + attempts);
                }
            }, 500);
        },*/
        /**
         * Evento cuando se selecciona un archivo
         */
        onFileChange: function (oEvent) {
            this._oFile = oEvent.getParameter("files")[0];
            if (this._oFile) {
                this.byId("btnLoadExcel").setEnabled(true);
                MessageToast.show("Archivo seleccionado: " + this._oFile.name);
            } else {
                this.byId("btnLoadExcel").setEnabled(false);
            }
        },

                /**
         * Cargar y procesar archivo Excel
         */
        onLoadExcel: function () {
            if (!this._oFile) {
                MessageBox.warning("Por favor seleccione un archivo Excel.");
                return;
            }
            var that = this;
            var oProgressIndicator = this.byId("progressIndicator");
            oProgressIndicator.setVisible(true);
            oProgressIndicator.setPercentValue(10);
            // Leer archivo Excel usando SheetJS (xlsx)
            var reader = new FileReader();
            reader.onload = function (e) {
                try {
                    oProgressIndicator.setPercentValue(30);
                    var data = new Uint8Array(e.target.result);
                    var workbook = XLSX.read(data, { type: 'array' });
                    oProgressIndicator.setPercentValue(50);
                    // Obtener la primera hoja
                    var firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    // Convertir a JSON
                    var jsonData = XLSX.utils.sheet_to_json(firstSheet, { 
                        raw: false,
                        dateNF: 'yyyy-mm-dd'
                    });
                    oProgressIndicator.setPercentValue(70);
                    if (jsonData.length === 0) {
                        MessageBox.error("El archivo Excel está vacío o no tiene el formato correcto.");
                        oProgressIndicator.setVisible(false);
                        return;
                    }
                    // Procesar y mapear datos
                    var aDocuments = that._processExcelData(jsonData);
                    oProgressIndicator.setPercentValue(90);
                    // Actualizar modelo
                    that.getView().getModel("documentsModel").setProperty("/documents", aDocuments);
                    // Actualizar contador
                    var oViewModel = that.getView().getModel("viewModel");
                    oViewModel.setProperty("/recordsCount", aDocuments.length);
                    oViewModel.setProperty("/recordsMessage", 
                        aDocuments.length + " registros cargados correctamente");
                    oViewModel.setProperty("/messageType", "Success");
                    oViewModel.setProperty("/dataValidated", false);
                    that.byId("recordsInfo").setVisible(true);
                    oProgressIndicator.setPercentValue(100);
                    setTimeout(function() {
                        oProgressIndicator.setVisible(false);
                        oProgressIndicator.setPercentValue(0);
                    }, 1000);
                    MessageToast.show("Datos cargados exitosamente");
                } catch (error) {
                    oProgressIndicator.setVisible(false);
                    MessageBox.error("Error al procesar el archivo Excel: " + error.message);
                    console.error("Error:", error);
                }
            };
            reader.onerror = function (error) {
                oProgressIndicator.setVisible(false);
                MessageBox.error("Error al leer el archivo: " + error);
            };
            reader.readAsArrayBuffer(this._oFile);
        },

        /**
         * Procesar datos del Excel y mapear a estructura requerida
         */
        _processExcelData: function (aExcelData) {
            var aDocuments = [];
            aExcelData.forEach(function (oRow, index) {
                var oDocument = {
                    rowNumber: index + 1,
                    COMP_CODE: oRow.COMP_CODE || oRow["Sociedad"] || "",
                    DOC_TYPE: oRow.DOC_TYPE || oRow["Tipo Documento"] || "",
                    DOC_DATE: this._formatDate(oRow.DOC_DATE || oRow["Fecha Documento"]),
                    PSTNG_DATE: this._formatDate(oRow.PSTNG_DATE || oRow["Fecha Contabilización"]),
                    REF_DOC_NO: oRow.REF_DOC_NO || oRow["Referencia Externa"] || "",
                    FISC_YEAR: oRow.FISC_YEAR || oRow["Ejercicio"] || "",
                    HEADER_TXT: oRow.HEADER_TXT || oRow["Texto Cabecera"] || "",
                    ITEMNO_ACC: oRow.ITEMNO_ACC || oRow["Posición"] || "",
                    GL_ACCOUNT: oRow.GL_ACCOUNT || oRow["Cuenta Mayor"] || "",
                    TAX_CODE: oRow.TAX_CODE || oRow["Indicador IVA"] || "",
                    PROFIT_CTR: oRow.PROFIT_CTR || oRow["Centro Beneficio"] || "",
                    HOUSEBANKID: oRow.HOUSEBANKID || oRow["Banco"] || "",
                    HOUSEBANKACCTID: oRow.HOUSEBANKACCTID || oRow["Cuenta Banco"] || "",
                    ITEM_TEXT: oRow.ITEM_TEXT || oRow["Texto Posición"] || "",
                    ALLOC_NMBR: oRow.ALLOC_NMBR || oRow["Asignación"] || "",
                    ITEMNO_ACCCUR: oRow.ITEMNO_ACCCUR || oRow["Posición Moneda"] || "",
                    CURRENCY: oRow.CURRENCY || oRow["Moneda"] || "",
                    CURRENCY_ISO: oRow.CURRENCY_ISO || oRow["Moneda ISO"] || "",
                    CUSTOMER: oRow.CUSTOMER || oRow["Cliente"] || "",
                    AMT_DOCCUR: oRow.AMT_DOCCUR || oRow["Importe"] || "",
                    REF_DOC: oRow.REF_DOC || oRow["Referencia Documento"] || "",
                    status: "Pendiente",
                    statusState: "None",
                    validationErrors: []
                };
                aDocuments.push(oDocument);
            }.bind(this));
            return aDocuments;
        },

         /**
         * Formatear fecha
         */
        _formatDate: function (sDate) {
            if (!sDate) return "";
            // Si ya está en formato YYYY-MM-DD
            if (typeof sDate === "string" && sDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
                return sDate;
            }
            // Si es un objeto Date
            if (sDate instanceof Date) {
                var year = sDate.getFullYear();
                var month = String(sDate.getMonth() + 1).padStart(2, '0');
                var day = String(sDate.getDate()).padStart(2, '0');
                return year + "-" + month + "-" + day;
            }
            // Si es string en formato DD/MM/YYYY o DD-MM-YYYY
            if (typeof sDate === "string") {
                var parts = sDate.split(/[\/\-\.]/);
                if (parts.length === 3) {
                    // Asumiendo DD/MM/YYYY
                    if (parts[0].length <= 2) {
                        return parts[2] + "-" + parts[1].padStart(2, '0') + "-" + parts[0].padStart(2, '0');
                    }
                    // Asumiendo YYYY/MM/DD
                    if (parts[0].length === 4) {
                        return parts[0] + "-" + parts[1].padStart(2, '0') + "-" + parts[2].padStart(2, '0');
                    }
                }
            }
            return sDate;
        },

                /**
         * Validar datos antes de procesar
         */
        onValidateData: function () {
            var aDocuments = this.getView().getModel("documentsModel").getProperty("/documents");
            if (aDocuments.length === 0) {
                MessageBox.warning("No hay datos para validar.");
                return;
            }
            BusyIndicator.show(0);
            var iErrors = 0;
            var iWarnings = 0;
            aDocuments.forEach(function (oDoc) {
                var aErrors = [];
                // Validaciones obligatorias
                if (!oDoc.COMP_CODE) {
                    aErrors.push("Sociedad es obligatoria");
                }
                if (!oDoc.DOC_TYPE) {
                    aErrors.push("Tipo de documento es obligatorio");
                }
                if (!oDoc.DOC_DATE) {
                    aErrors.push("Fecha de documento es obligatoria");
                }
                if (!oDoc.PSTNG_DATE) {
                    aErrors.push("Fecha de contabilización es obligatoria");
                }
                /*if (!oDoc.GL_ACCOUNT) {
                    aErrors.push("Cuenta mayor es obligatoria");
                }*/
                //if (!oDoc.CURRENCY) {
                //    aErrors.push("Moneda es obligatoria");
                //}
                if (!oDoc.AMT_DOCCUR) {
                    aErrors.push("Importe es obligatorio");
                }
                // Validaciones de formato
                if (oDoc.AMT_DOCCUR && isNaN(parseFloat(oDoc.AMT_DOCCUR))) {
                    aErrors.push("Importe debe ser numérico");
                }
                // Actualizar estado
                if (aErrors.length > 0) {
                    oDoc.status = "Error: " + aErrors.join(", ");
                    oDoc.statusState = "Error";
                    oDoc.validationErrors = aErrors;
                    iErrors++;
                } else {
                    oDoc.status = "Validado";
                    oDoc.statusState = "Success";
                    oDoc.validationErrors = [];
                }
            });
            // Actualizar modelo
            this.getView().getModel("documentsModel").refresh();
            BusyIndicator.hide();
            // Mostrar resultado
            var oViewModel = this.getView().getModel("viewModel");
            if (iErrors === 0) {
                oViewModel.setProperty("/dataValidated", true);
                oViewModel.setProperty("/recordsMessage", 
                    "Todos los registros validados correctamente");
                oViewModel.setProperty("/messageType", "Success");
                MessageToast.show("Validación exitosa");
            } else {
                oViewModel.setProperty("/dataValidated", false);
                oViewModel.setProperty("/recordsMessage", 
                    iErrors + " registros con errores de validación");
                oViewModel.setProperty("/messageType", "Error");
                MessageBox.error("Se encontraron " + iErrors + " registros con errores. Por favor corrija los datos.");
            }
        },

        /**
         * Procesar documentos y enviar a SAP
         */
        onProcessDocuments: function () {
            
            var that = this;

            that.onValidateData();
            var aDocuments = this.getView().getModel("documentsModel").getProperty("/documents");
            // Filtrar solo documentos validados
            var aValidDocuments = aDocuments.filter(function (oDoc) {
                return oDoc.statusState === "Success";
            });
            if (aValidDocuments.length === 0) {
                MessageBox.warning("No hay documentos validados para procesar.");
                return;
            }
            MessageBox.confirm(
                "¿Desea procesar " + aValidDocuments.length + " registros?",
                {
                    title: "Confirmar Procesamiento",
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            that._processDocumentsToSAP(aValidDocuments);
                        }
                    }
                }
            );
        },

        _processDocumentsToSAP: function (aDocuments) {
            var that = this;
            var oModel = this.getView().getModel(); // OData Model
            BusyIndicator.show(0);
            // Preparar documentos para envío
            var aBatchDocuments = aDocuments.map(function (oDoc) {
                return {
                    COMP_CODE: oDoc.COMP_CODE,
                    DOC_TYPE: oDoc.DOC_TYPE,
                    DOC_DATE: oDoc.DOC_DATE,
                    PSTNG_DATE: oDoc.PSTNG_DATE,
                    REF_DOC_NO: oDoc.REF_DOC_NO,
                    FISC_YEAR: oDoc.FISC_YEAR,
                    HEADER_TXT: oDoc.HEADER_TXT,
                    ITEMNO_ACC: oDoc.ITEMNO_ACC,
                    GL_ACCOUNT: oDoc.GL_ACCOUNT,
                    TAX_CODE: oDoc.TAX_CODE,
                    PROFIT_CTR: oDoc.PROFIT_CTR,
                    HOUSEBANKID: oDoc.HOUSEBANKID,
                    HOUSEBANKACCTID: oDoc.HOUSEBANKACCTID,
                    ITEM_TEXT: oDoc.ITEM_TEXT,
                    ALLOC_NMBR: oDoc.ALLOC_NMBR,
                    ITEMNO_ACCCUR: oDoc.ITEMNO_ACCCUR,
                    CURRENCY: oDoc.CURRENCY,
                    CURRENCY_ISO: oDoc.CURRENCY_ISO,
                    CUSTOMER: oDoc.CUSTOMER,
                    AMT_DOCCUR: oDoc.AMT_DOCCUR,
                    REF_DOC: oDoc.REF_DOC
                };
            });
            // Convertir a JSON string
            var sJsonData = JSON.stringify(aBatchDocuments);
            //var bOriginalUseBatch = oModel.bUseBatch;
            //oModel.bUseBatch = false;
            // Llamar a la acción OData processBatchDocuments
            oModel.callFunction("/ProcessBatch", {
                method: "POST",
                urlParameters: {
                    JsonData: sJsonData
                },
                success: function (oData, response) {

                    //console.log("=== RESPONSE COMPLETA ===");
    //console.log("oData:", JSON.stringify(oData, null, 2));
    //console.log("response:", response);
    //console.log("results:", oData.results);
    //console.log("========================");

                     //oModel.setUseBatch(bOriginalUseBatch);
                    BusyIndicator.hide();
                    var aResults = oData.results || [];
                    var iSuccess = 0;
                    var iError = 0;
                    // Actualizar estados en la tabla
                    aDocuments.forEach(function (oDoc, index) {
                        var sSapMessage = response.headers["sap-message"];
                        var oSapMessage = JSON.parse(sSapMessage);
                        //console.log("SAP Message for document " + (index + 1) + ":", oSapMessage);

                        oDoc.status = oSapMessage["message"].substring(2) ; //oSapMessage["severity"] + ": " + oSapMessage["message"] ;
                            if (oSapMessage["severity"] === "info") {
                                oDoc.statusState = "Success";
                                oDoc.documentNumber = oSapMessage["message"] || "";
                                iSuccess++;
                            } else {
                                oDoc.statusState = "Error";
                                iError++;
                            }
                       /* if (aResults[index]) {
                            var oResult = aResults[index];
                            oDoc.status = oResult.Status + ": " + oResult.Message;
                            if (oResult.Status === "SUCCESS") {
                                oDoc.statusState = "Success";
                                oDoc.documentNumber = oResult.DocumentNumber || "";
                                iSuccess++;
                            } else {
                                oDoc.statusState = "Error";
                                iError++;
                            }
                        } else {
                            oDoc.status = "Error: Sin respuesta del servidor";
                            oDoc.statusState = "Error";
                            iError++;
                        }*/
                    });
                    // Refrescar modelo
                    that.getView().getModel("documentsModel").refresh();
                    // Actualizar mensaje
                    var oViewModel = that.getView().getModel("viewModel");
                    var sMessage = iSuccess + " registros procesados exitosamente";
                    if (iError > 0) {
                        sMessage += ", " + iError + " con errores";
                        oViewModel.setProperty("/messageType", "Warning");
                    } else {
                        oViewModel.setProperty("/messageType", "Success");
                    }
                    oViewModel.setProperty("/recordsMessage", sMessage);
                    // Mostrar mensaje
                    MessageBox.success(
                        sMessage,
                        {
                            title: "Procesamiento Completado",
                            onClose: function () {
                                MessageToast.show("Registros procesados");
                            }
                        }
                    );
                },
                error: function (oError) {
                    BusyIndicator.hide();
                    var sErrorMessage = "Error al procesar documentos";
                    try {
                        var oErrorResponse = JSON.parse(oError.responseText);
                        if (oErrorResponse.error && oErrorResponse.error.message) {
                            sErrorMessage = oErrorResponse.error.message.value;
                        }
                    } catch (e) {
                        sErrorMessage = oError.message || sErrorMessage;
                    }
                    // Marcar todos como error
                    aDocuments.forEach(function (oDoc) {
                        oDoc.status = "Error: " + sErrorMessage;
                        oDoc.statusState = "Error";
                    });
                    that.getView().getModel("documentsModel").refresh();
                    MessageBox.error(
                        "Error al procesar los documentos: " + sErrorMessage,
                        {
                            title: "Error de Procesamiento",
                            details: oError.responseText
                        }
                    );
                    console.error("Error procesando documentos:", oError);
                }
            });
        },
        /**
         * Limpiar tabla y reiniciar
         */
        onClearTable: function () {
            var that = this;
            MessageBox.confirm(
                "¿Desea limpiar todos los datos de la tabla?",
                {
                    title: "Confirmar Limpieza",
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            that.getView().getModel("documentsModel").setProperty("/documents", []);
                            var oViewModel = that.getView().getModel("viewModel");
                            oViewModel.setProperty("/recordsCount", 0);
                            oViewModel.setProperty("/recordsMessage", "");
                            oViewModel.setProperty("/dataValidated", false);
                            that.byId("recordsInfo").setVisible(false);
                            that.byId("fileUploader").clear();
                            that.byId("btnLoadExcel").setEnabled(false);
                            that._oFile = null;
                            MessageToast.show("Tabla limpiada");
                        }
                    }
                }
            );
        },
        /**
         * Descargar plantilla Excel
         */
        onDownloadTemplate: function () {
            var aColumns = [
                {
                    label: 'COMP_CODE',
                    property: 'COMP_CODE',
                    type: EdmType.String
                },
                {
                    label: 'DOC_TYPE',
                    property: 'DOC_TYPE',
                    type: EdmType.String
                },
                {
                    label: 'DOC_DATE',
                    property: 'DOC_DATE',
                    type: EdmType.String
                },
                {
                    label: 'PSTNG_DATE',
                    property: 'PSTNG_DATE',
                    type: EdmType.String
                },
                {
                    label: 'REF_DOC_NO',
                    property: 'REF_DOC_NO',
                    type: EdmType.String
                },
                {
                    label: 'FISC_YEAR',
                    property: 'FISC_YEAR',
                    type: EdmType.String
                },
                {
                    label: 'HEADER_TXT',
                    property: 'HEADER_TXT',
                    type: EdmType.String
                },
                {
                    label: 'ITEMNO_ACC',
                    property: 'ITEMNO_ACC',
                    type: EdmType.String
                },
                {
                    label: 'GL_ACCOUNT',
                    property: 'GL_ACCOUNT',
                    type: EdmType.String
                },
                {
                    label: 'TAX_CODE',
                    property: 'TAX_CODE',
                    type: EdmType.String
                },
                {
                    label: 'PROFIT_CTR',
                    property: 'PROFIT_CTR',
                    type: EdmType.String
                },
                {
                    label: 'HOUSEBANKID',
                    property: 'HOUSEBANKID',
                    type: EdmType.String
                },
                {
                    label: 'HOUSEBANKACCTID',
                    property: 'HOUSEBANKACCTID',
                    type: EdmType.String
                },
                {
                    label: 'ITEM_TEXT',
                    property: 'ITEM_TEXT',
                    type: EdmType.String
                },
                {
                    label: 'ALLOC_NMBR',
                    property: 'ALLOC_NMBR',
                    type: EdmType.String
                },
                {
                    label: 'ITEMNO_ACCCUR',
                    property: 'ITEMNO_ACCCUR',
                    type: EdmType.String
                },
                {
                    label: 'CURRENCY',
                    property: 'CURRENCY',
                    type: EdmType.String
                },
                {
                    label: 'CURRENCY_ISO',
                    property: 'CURRENCY_ISO',
                    type: EdmType.String
                },
                {
                    label: 'CUSTOMER',
                    property: 'CUSTOMER',
                    type: EdmType.String
                },
                {
                    label: 'AMT_DOCCUR',
                    property: 'AMT_DOCCUR',
                    type: EdmType.String
                },
                {
                    label: 'REF_DOC',
                    property: 'REF_DOC',
                    type: EdmType.String
                }
            ];
            // Datos de ejemplo
            var aTemplateData = [
                {
                    COMP_CODE: '1000',
                    DOC_TYPE: 'SA',
                    DOC_DATE: '2024-01-15',
                    PSTNG_DATE: '2024-01-15',
                    REF_DOC_NO: 'REF001',
                    FISC_YEAR: '2024',
                    HEADER_TXT: 'Ejemplo Documento 1',
                    ITEMNO_ACC: '1',
                    GL_ACCOUNT: '100000',
                    TAX_CODE: 'V0',
                    PROFIT_CTR: 'PC001',
                    HOUSEBANKID: 'BANK1',
                    HOUSEBANKACCTID: 'ACC001',
                    ITEM_TEXT: 'Texto de ejemplo',
                    ALLOC_NMBR: 'ALLOC001',
                    ITEMNO_ACCCUR: '1',
                    CURRENCY: 'USD',
                    CURRENCY_ISO: 'USD',
                    CUSTOMER: 'CUST001',
                    AMT_DOCCUR: '1000.00',
                    REF_DOC: 'DOC001'
                },
                {
                    COMP_CODE: '2000',
                    DOC_TYPE: 'KR',
                    DOC_DATE: '2024-01-16',
                    PSTNG_DATE: '2024-01-16',
                    REF_DOC_NO: 'REF002',
                    FISC_YEAR: '2024',
                    HEADER_TXT: 'Ejemplo Documento 2',
                    ITEMNO_ACC: '2',
                    GL_ACCOUNT: '200000',
                    TAX_CODE: 'V1',
                    PROFIT_CTR: 'PC002',
                    HOUSEBANKID: 'BANK2',
                    HOUSEBANKACCTID: 'ACC002',
                    ITEM_TEXT: 'Otro texto de ejemplo',
                    ALLOC_NMBR: 'ALLOC002',
                    ITEMNO_ACCCUR: '2',
                    CURRENCY: 'EUR',
                    CURRENCY_ISO: 'EUR',
                    CUSTOMER: 'CUST002',
                    AMT_DOCCUR: '2000.00',
                    REF_DOC: 'DOC002'
                }
            ];
            var oSettings = {
                workbook: {
                    columns: aColumns,
                    hierarchyLevel: 'Level'
                },
                dataSource: aTemplateData,
                fileName: 'Template de Pagos.xlsx',
                worker: false
            };
            var oSheet = new Spreadsheet(oSettings);
            oSheet.build().finally(function () {
                oSheet.destroy();
                MessageToast.show("Template descargado exitosamente");
            });
        }
    });
});