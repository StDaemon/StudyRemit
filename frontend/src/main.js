import { createApp, shallowRef } from 'vue'
import '../styles/markets.css'
import '../styles/ledger.css'
import App from './App.vue'
import universities from '../../data/catalog/universities.json'
import policies from '../../data/catalog/payment-policies.json'

const model = shallowRef(null)
const { subscribe, actions } = window.StudyRemit
subscribe(next => { model.value = next }, universities, policies)
createApp(App, { state: model, actions }).mount('#app')
