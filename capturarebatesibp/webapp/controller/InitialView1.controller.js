sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/CustomTreeItem",
    "sap/m/HBox",
    "sap/m/VBox",
    "sap/m/Label",
    "sap/m/Text"
], (Controller,
    JSONModel,
    CustomTreeItem,
    HBox,
    VBox,
    Label,
    Text) => {
    "use strict";

    return Controller.extend("com.alen.sd.capturarebatesibp.capturarebatesibp.controller.InitialView1", {
        onInit() {
            // Datos de ejemplo.
            // Cada cabecera contiene sus ítems en "children".
            /*var oData = {
                nodes: [
                    {
                        NodeType: "H",
                        Pedido: "4500001000",
                        Cliente: "Cliente A",
                        Fecha: "2026-11-26",
                        children: [
                            {
                                NodeType: "I",
                                Posicion: "10",
                                Material: "MAT-001",
                                Cantidad: "5",
                                Unidad: "PZA"
                            },
                            {
                                NodeType: "I",
                                Posicion: "20",
                                Material: "MAT-002",
                                Cantidad: "12",
                                Unidad: "PZA"
                            }
                        ]
                    },
                    {
                        NodeType: "H",
                        Pedido: "4500001001",
                        Cliente: "Cliente B",
                        Fecha: "2026-11-25",
                        children: [
                            {
                                NodeType: "I",
                                Posicion: "10",
                                Material: "MAT-003",
                                Cantidad: "3",
                                Unidad: "CJ"
                            },
                            {
                                NodeType: "I",
                                Posicion: "20",
                                Material: "MAT-004",
                                Cantidad: "8",
                                Unidad: "PZA"
                            }
                        ]
                    }
                ]
            };

            var oModel = new JSONModel(oData);
            this.getView().setModel(oModel, "demo");

            // El factory decide qué diseño crear para cada nodo.
            this.byId("pedidosTree").bindItems({
                path: "demo>/nodes",
                parameters: {
                    arrayNames: ["children"]
                },
                factory: this._createTreeItem.bind(this)
            });*/
            
        }

        /*_createTreeItem: function (sId, oContext) {
            var oNode = oContext.getObject();
            var aFields;

            if (oNode.NodeType === "H") {
                // Diseño de la cabecera.
                aFields = [
                    this._createField("Pedido", "{demo>Pedido}", "12rem"),
                    this._createField("Cliente", "{demo>Cliente}", "12rem"),
                    this._createField("Fecha", "{demo>Fecha}", "10rem")
                ];
            } else if (oNode.NodeType === "I") {
                // Diseño de los ítems.
                aFields = [
                    this._createField("Posición", "{demo>Posicion}", "8rem"),
                    this._createField("Material", "{demo>Material}", "12rem"),
                    this._createField(
                        "Cantidad",
                        "{demo>Cantidad} {demo>Unidad}",
                        "10rem"
                    )
                ];
            } else {
                // Respaldo para un tipo de nodo no contemplado.
                aFields = [
                    new Text({
                        text: "Tipo de nodo no reconocido"
                    })
                ];
            }

            return new CustomTreeItem(sId, {
                content: [
                    new HBox({
                        wrap: "Wrap",
                        items: aFields
                    })
                ]
            });
        },

        _createField: function (sLabel, sValueBinding, sWidth) {
            return new VBox({
                width: sWidth,
                items: [
                    new Label({
                        text: sLabel,
                        design: "Bold"
                    }),
                    new Text({
                        text: sValueBinding
                    })
                ]
            }).addStyleClass("sapUiSmallMarginEnd sapUiTinyMarginBottom");
        }*/
    });
});