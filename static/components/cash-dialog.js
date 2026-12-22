// cashow: rekenhulp voor wisselgeld bij een cash-afrekening.
//
// Puur een hulpmiddel op het scherm. Het bedrag dat naar LNbits gaat blijft
// het factuurbedrag, en "ontvangen" en "wisselgeld" worden nergens bewaard.
//
// Staat bewust in een eigen bestand in plaats van in dialogs.html, zodat een
// rebase op upstream hier niet op botst.
//
// De indeling (coupures links, bedrag en berekening rechts) staat in
// static/css/payment-modal.css en is gedeeld met de andere betaalmethodes.
//
// Let op: in een component-template gelden de standaard Vue-delimiters, niet
// de ${ } van de pagina-templates. Daarom overal v-text en :label.
window.app.component('tpos-cash-dialog', {
  name: 'tpos-cash-dialog',
  props: [
    'methodLabel',
    'currency',
    'toPay',
    'activePaymentAmountWithTipFormatted',
    'validating',
    'format'
  ],
  emits: ['validate'],
  data() {
    return {
      // coupures in centen, zodat er nergens met kommagetallen gerekend wordt
      notes: [
        {cents: 500, label: '5', color: '#8a979d'},
        {cents: 1000, label: '10', color: '#c4675f'},
        {cents: 2000, label: '20', color: '#5a86b5'},
        {cents: 5000, label: '50', color: '#d08a4a'}
      ],
      coins: [
        {cents: 50, label: '0,50'},
        {cents: 100, label: '1'},
        {cents: 200, label: '2'}
      ],
      counts: {}
    }
  },
  computed: {
    toPayCaption() {
      return `${this.methodLabel} TO PAY`
    },
    // cashow: formatAmount deelt door de schaal van de serverdenominatie
    // zodra die geen sats is. In dat geval staan bedragen in minor units en
    // niet in euro. Daarom rekent dit component intern in eurocenten en
    // vertaalt het alleen op de rand, zodat de coupures kloppen ongeacht de
    // instelling van de instance.
    unitsPerEuro() {
      if (typeof g === 'undefined' || !g.settings) return 1
      if (g.settings.denomination === 'sats') return 1
      return window.tposUtils.getTposCurrencyScale(g.settings.denomination)
    },
    toPayCents() {
      const euro = (Number(this.toPay) || 0) / this.unitsPerEuro
      return Math.round(euro * 100)
    },
    receivedCents() {
      return Object.keys(this.counts).reduce(
        (total, cents) => total + Number(cents) * this.counts[cents],
        0
      )
    },
    receivedFormatted() {
      return this.formatCents(this.receivedCents)
    },
    hasInput() {
      return this.receivedCents > 0
    },
    differenceCents() {
      return this.receivedCents - this.toPayCents
    },
    isShort() {
      return this.hasInput && this.differenceCents < 0
    },
    differenceLabel() {
      return this.isShort ? 'STILL TO RECEIVE' : 'CHANGE'
    },
    differenceFormatted() {
      // zonder ingetikte coupures is het wisselgeld nog niets, anders zou hier
      // het volle bedrag staan alsof de kassier dat moet teruggeven
      if (!this.hasInput) return this.formatCents(0)
      return this.formatCents(Math.abs(this.differenceCents))
    },
    differenceClass() {
      if (!this.hasInput) return 'tpos-cash__difference--empty'
      return this.isShort ? 'text-orange-9' : 'text-green-7'
    }
  },
  methods: {
    formatCents(cents) {
      return this.format((cents / 100) * this.unitsPerEuro, this.currency)
    },
    countFor(cents) {
      return this.counts[cents] || 0
    },
    add(cents) {
      this.counts[cents] = this.countFor(cents) + 1
    },
    remove(cents) {
      const current = this.countFor(cents)
      if (current <= 0) return
      this.counts[cents] = current - 1
    },
    reset() {
      this.counts = {}
    }
  },
  template: `
    <div class="tpos-pay tpos-pay--split">
      <div class="tpos-pay__main">
        <div class="tpos-cash__header">
          <div class="tpos-pay__label">NOTES</div>
          <q-btn
            flat
            round
            color="grey"
            icon="restart_alt"
            aria-label="Reset"
            @click="reset"
          ></q-btn>
        </div>
        <div class="tpos-cash__notes">
          <div
            v-for="note in notes"
            :key="note.cents"
            class="tpos-cash__tile"
            :class="{'tpos-cash__tile--active': countFor(note.cents)}"
          >
            <div
              class="tpos-cash__strip"
              :style="{backgroundColor: note.color}"
            ></div>
            <q-btn
              flat
              no-caps
              align="left"
              class="tpos-cash__add"
              :aria-label="'Add ' + note.label + ' euro'"
              @click="add(note.cents)"
            >
              <div class="column items-start">
                <div
                  class="tpos-cash__value"
                  v-text="'€ ' + note.label"
                ></div>
                <div
                  v-if="countFor(note.cents)"
                  class="tpos-cash__count"
                  v-text="'× ' + countFor(note.cents)"
                ></div>
              </div>
            </q-btn>
            <q-btn
              flat
              icon="remove"
              class="tpos-cash__remove"
              :class="{invisible: !countFor(note.cents)}"
              :disable="!countFor(note.cents)"
              :aria-label="'Remove ' + note.label + ' euro'"
              @click="remove(note.cents)"
            ></q-btn>
          </div>
        </div>
        <div class="tpos-cash__coins">
          <div
            v-for="coin in coins"
            :key="coin.cents"
            class="tpos-cash__tile"
            :class="{'tpos-cash__tile--active': countFor(coin.cents)}"
          >
            <q-btn
              flat
              no-caps
              align="left"
              class="tpos-cash__add"
              :aria-label="'Add ' + coin.label + ' euro'"
              @click="add(coin.cents)"
            >
              <div class="column items-start">
                <div
                  class="tpos-cash__value"
                  v-text="'€ ' + coin.label"
                ></div>
                <div
                  v-if="countFor(coin.cents)"
                  class="tpos-cash__count"
                  v-text="'× ' + countFor(coin.cents)"
                ></div>
              </div>
            </q-btn>
            <q-btn
              flat
              icon="remove"
              class="tpos-cash__remove"
              :class="{invisible: !countFor(coin.cents)}"
              :disable="!countFor(coin.cents)"
              :aria-label="'Remove ' + coin.label + ' euro'"
              @click="remove(coin.cents)"
            ></q-btn>
          </div>
        </div>
      </div>

      <div class="tpos-pay__summary">
        <div class="tpos-pay__label" v-text="toPayCaption"></div>
        <div
          class="tpos-pay__amount"
          v-text="activePaymentAmountWithTipFormatted"
        ></div>
        <div class="tpos-cash__calc">
          <div class="tpos-cash__line">
            <div class="tpos-pay__label">RECEIVED</div>
            <div class="tpos-cash__received" v-text="receivedFormatted"></div>
          </div>
          <div class="tpos-cash__line">
            <div class="tpos-pay__label" v-text="differenceLabel"></div>
            <div
              class="tpos-cash__difference"
              :class="differenceClass"
              v-text="differenceFormatted"
            ></div>
          </div>
        </div>
      </div>

      <div class="tpos-pay__actions">
        <q-btn
          color="primary"
          :loading="validating"
          label="VALIDATE"
          @click="$emit('validate')"
        ></q-btn>
        <q-btn v-close-popup flat color="grey" label="CLOSE"></q-btn>
      </div>
    </div>
  `
})
