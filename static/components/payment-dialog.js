window.app.component('tpos-payment-dialog', {
  name: 'tpos-payment-dialog',
  props: [
    'dialogData',
    'activePaymentAmountFormatted',
    'activePaymentAmountWithTipFormatted',
    'tipAmount',
    'tipAmountFormatted',
    'nfcTagReading'
  ],
  emits: ['copy'],
  computed: {
    isOnchain() {
      return this.dialogData?.payment_method === 'onchain'
    },
    onchainUri() {
      const address = this.dialogData?.onchain_address
      if (!address) return null

      const params = new URLSearchParams()
      const satAmount = Number(this.dialogData?.onchain_amount_sat || 0)

      if (satAmount > 0) {
        const btcAmount = (satAmount / 100000000)
          .toFixed(8)
          .replace(/\.?0+$/, '')
        params.set('amount', btcAmount)
      }

      if (tpos?.name) {
        params.set('label', `LNbits TPoS ${tpos.name}`)
      } else {
        params.set('label', 'LNbits TPoS')
      }

      params.set('message', 'Thank you for your order')

      const query = params.toString()
      return `bitcoin:${address}${query ? `?${query}` : ''}`
    },
    qrValue() {
      if (this.isOnchain) {
        return this.onchainUri
      }
      return this.dialogData?.lightning_payment_request || null
    },
    amountSummary() {
      return this.activePaymentAmountFormatted || ''
    },
    totalSummary() {
      return this.activePaymentAmountWithTipFormatted || ''
    },
    tipSummary() {
      return this.tipAmount > 0 ? `(+ ${this.tipAmountFormatted} tip)` : ''
    },
    onchainHref() {
      return this.onchainUri || ''
    }
  },
  methods: {
    copyCurrentValue() {
      if (this.qrValue) {
        this.$emit('copy', this.qrValue)
      }
    }
  },
  // cashow: indeling in static/css/payment-modal.css. De knop "Copy invoice" is
  // bewust weggelaten, kopiëren kan alleen nog bij een onchain-adres.
  template: `
    <div class="tpos-pay tpos-pay--split">
      <div class="tpos-pay__main">
        <div class="tpos-pay__qr">
          <lnbits-qrcode
            :show-buttons="false"
            :value="qrValue"
            :href="isOnchain ? onchainHref : qrValue"
          ></lnbits-qrcode>
        </div>
      </div>

      <div class="tpos-pay__summary">
        <div class="tpos-pay__amount" v-text="totalSummary"></div>
        <div v-if="tipSummary" class="q-mt-xs">
          <span v-text="amountSummary"></span>
          <span class="q-ml-xs" v-text="tipSummary"></span>
        </div>
        <template v-if="isOnchain">
          <div
            v-if="dialogData.onchain_amount_sat"
            class="text-subtitle2 q-mt-sm"
            v-text="dialogData.onchain_amount_sat + ' sats'"
          ></div>
          <a
            class="tpos-pay__address text-secondary"
            :href="onchainHref"
            v-text="dialogData.onchain_address"
          ></a>
        </template>
        <div v-else class="q-mt-sm">
          <q-chip square v-if="nfcTagReading" label="NFC supported" icon="nfc" color="positive" text-color="white">
          </q-chip>
          <q-chip square v-else label="NFC not supported" icon="nfc_off" text-color="grey">
          </q-chip>
        </div>
      </div>

      <div class="tpos-pay__actions">
        <q-btn
          v-if="isOnchain"
          outline
          color="grey"
          @click="copyCurrentValue()"
          :disable="!qrValue"
          label="Copy address"
        ></q-btn>
        <q-btn v-close-popup flat color="grey" label="Close"></q-btn>
      </div>
    </div>
  `
})
