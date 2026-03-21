import Vue from "vue";
//import Vuetify from 'vuetify/lib'
import Vuetify from "vuetify";

import "vuetify/src/stylus/app.styl";
import "../../theme/default.styl";

import VuetifyDialog from "vuetify-dialog";

Vue.use(Vuetify, {
  theme: {
    primary: "#041634",
    secondary: "#424242",
    accent: "#82B1FF",
    error: "#FF5252",
    info: "#2196F3",
    success: "#4CAF50",
    warning: "#FFC107",
  },
  customProperties: true,
  iconfont: "fa",
});

Vue.use(VuetifyDialog);
