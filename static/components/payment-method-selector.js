window.app.component('tpos-payment-method-selector', {
  name: 'tpos-payment-method-selector',
  props: {
    bitcoinSymbol: {type: String, required: true},
    currency: {type: String, required: true},
    currencySymbol: {type: String, required: true},
    fiatProvider: {type: Boolean, default: false},
    tapToPayEnabled: {type: Boolean, default: false},
    allowCashSettlement: {type: Boolean, default: false},
    onchainEnabled: {type: Boolean, default: false},
    tabsEnabled: {type: Boolean, default: false},
    isSettlingTab: {type: Boolean, default: false},
    drawer: {type: Boolean, default: false},
    disabled: {type: Boolean, default: false}
  },
  emits: ['select'],
  computed: {
    // cashow: in de winkelwagen twee knoppen per rij, in de dialoog onder elkaar
    buttonCol() {
      return this.drawer ? 'col-6' : 'col-12'
    },
    buttonSpacing() {
      return this.drawer ? 'q-px-sm' : 'q-px-lg q-mb-md'
    }
  },
  template: `
    <div class="row q-col-gutter-sm q-pt-xs">
      <div :class="buttonCol">
        <q-btn
          class="full-width q-py-sm"
          :class="buttonSpacing"
          :size="drawer ? 'lg' : 'xl'"
          color="primary"
          rounded
          :disable="disabled"
          aria-label="Lightning Network"
          @click="$emit('select', 'btc')"
        >
          <div class="row items-center no-wrap q-gutter-x-sm">
            <q-icon name="card_membership" size="30px"></q-icon>
            <span class="text-subtitle1 text-weight-medium">CLUB WALLET</span>
          </div>
        </q-btn>
      </div>
      <div :class="buttonCol" v-if="onchainEnabled">
        <q-btn
          class="full-width q-py-sm"
          :class="buttonSpacing"
          :size="drawer ? 'lg' : 'xl'"
          color="primary"
          rounded
          :disable="disabled"
          aria-label="Bitcoin Onchain"
          @click="$emit('select', 'btc_onchain')"
        >
          <div class="row items-center no-wrap q-gutter-x-sm">
            <span class="text-h4 text-weight-bold" v-text="bitcoinSymbol"></span>
            <span class="text-subtitle1 text-weight-medium">Onchain</span>
          </div>
        </q-btn>
      </div>
      <div :class="buttonCol" v-if="allowCashSettlement && currency != 'sats'">
        <q-btn
          class="full-width q-py-sm"
          :class="buttonSpacing"
          :size="drawer ? 'lg' : 'xl'"
          color="secondary"
          rounded
          :disable="disabled"
          :aria-label="'Cash ' + currency"
          @click="$emit('select', 'cash')"
        >
          <div class="row items-center no-wrap q-gutter-x-xs">
            <span
              v-if="!drawer"
              class="text-h5 text-weight-bold"
              v-text="currencySymbol"
            ></span>
            <q-icon name="toll" size="30px"></q-icon>
            <span class="text-subtitle1 text-weight-medium">CASH</span>
          </div>
        </q-btn>
      </div>
      <div :class="buttonCol" v-if="allowCashSettlement && currency != 'sats'">
        <q-btn
          class="full-width q-py-sm"
          :class="buttonSpacing"
          :size="drawer ? 'lg' : 'xl'"
          color="secondary"
          rounded
          :disable="disabled"
          :aria-label="'QR sticker ' + currency"
          @click="$emit('select', 'custom')"
        >
          <div class="row items-center no-wrap q-gutter-x-xs">
            <span
              v-if="!drawer"
              class="text-h5 text-weight-bold"
              v-text="currencySymbol"
            ></span>
            <q-icon name="qr_code" size="30px"></q-icon>
            <span class="text-subtitle1 text-weight-medium">QR STICKER</span>
          </div>
        </q-btn>
      </div>
      <div :class="buttonCol" v-if="tapToPayEnabled">
        <q-btn
          class="full-width q-py-sm"
          :class="buttonSpacing"
          :size="drawer ? 'lg' : 'xl'"
          color="secondary"
          rounded
          :disable="disabled"
          :aria-label="'Tap to Pay ' + currency"
          @click="$emit('select', 'fiat_tap')"
        >
          <div class="row items-center no-wrap q-gutter-x-xs">
            <span
              v-if="!drawer"
              class="text-h5 text-weight-bold"
              v-text="currencySymbol"
            ></span>
            <q-icon name="credit_card" size="30px"></q-icon>
            <q-icon v-if="!drawer" name="phone_android" size="30px"></q-icon>
            <span class="text-subtitle1 text-weight-medium">BANK</span>
          </div>
        </q-btn>
      </div>
      <div :class="buttonCol" v-if="tabsEnabled && !isSettlingTab">
        <q-btn
          class="full-width q-py-sm"
          :class="buttonSpacing"
          :size="drawer ? 'lg' : 'xl'"
          color="secondary"
          rounded
          :disable="disabled"
          aria-label="Add to tab"
          @click="$emit('select', 'tab')"
        >
          <div class="row items-center no-wrap q-gutter-x-xs">
            <q-icon class="text-h4" name="playlist_add_check"></q-icon>
            <span class="text-subtitle1 text-weight-medium">Tab</span>
          </div>
        </q-btn>
      </div>
    </div>
  `
})
