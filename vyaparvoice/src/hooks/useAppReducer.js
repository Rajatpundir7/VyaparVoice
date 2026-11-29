/* Contains: Central app state reducer and context provider.
   Provides: useAppReducer hook with state machine (IDLE → LISTENING → PARSING →
   CONFIRMING → EXECUTING → SUCCESS), action dispatchers for voice events, intent
   parsing, confirmation flow, ledger/reminder data, and view navigation. */

import { useReducer, useCallback } from 'react';
import { APP_STATES, ACTION_TYPES, VIEWS } from '../utils/constants.js';
import { loadLedger, loadReminders, loadProducts, loadContacts } from '../services/storageService.js';

// ─── Initial State ───────────────────────────────────────────────────────────

function createInitialState() {
  return {
    // App state machine
    appState: APP_STATES.IDLE,
    currentView: VIEWS.HOME,

    // Voice state
    language: 'hi-IN',
    isListening: false,
    partialTranscript: '',
    finalTranscript: '',
    speechConfidence: 0,

    // Intent state
    parsedIntent: null,
    editableIntent: null,

    // Feedback
    successMessage: '',
    errorMessage: '',

    // Data
    ledgerEntries: [],
    reminders: [],
    products: [],
    contacts: [],

    // Metrics
    lastLatencyMs: 0,
  };
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function appReducer(state, action) {
  switch (action.type) {
    case ACTION_TYPES.START_LISTENING:
      return {
        ...state,
        appState: APP_STATES.LISTENING,
        isListening: true,
        partialTranscript: '',
        finalTranscript: '',
        parsedIntent: null,
        editableIntent: null,
        successMessage: '',
        errorMessage: '',
      };

    case ACTION_TYPES.STOP_LISTENING:
      return {
        ...state,
        isListening: false,
      };

    case ACTION_TYPES.SET_PARTIAL_TRANSCRIPT:
      return {
        ...state,
        partialTranscript: action.payload,
      };

    case ACTION_TYPES.SET_TRANSCRIPT:
      return {
        ...state,
        appState: APP_STATES.PARSING,
        isListening: false,
        finalTranscript: action.payload.transcript,
        speechConfidence: action.payload.confidence,
        lastLatencyMs: action.payload.latencyMs || 0,
      };

    case ACTION_TYPES.PARSE_COMPLETE:
      return {
        ...state,
        appState: action.payload.intent === 'UNKNOWN'
          ? APP_STATES.ERROR
          : APP_STATES.CONFIRMING,
        parsedIntent: action.payload,
        editableIntent: { ...action.payload, entities: { ...action.payload.entities } },
        errorMessage: action.payload.intent === 'UNKNOWN'
          ? 'समझ नहीं आया। कृपया फिर से बोलिए। (Could not understand, please try again)'
          : '',
      };

    case ACTION_TYPES.EDIT_FIELD:
      if (!state.editableIntent) return state;
      return {
        ...state,
        editableIntent: {
          ...state.editableIntent,
          entities: {
            ...state.editableIntent.entities,
            [action.payload.field]: action.payload.value,
          },
          // Remove from lowConfidenceFields after manual edit
          lowConfidenceFields: state.editableIntent.lowConfidenceFields.filter(
            (f) => f !== action.payload.field
          ),
        },
      };

    case ACTION_TYPES.CONFIRM_ACTION:
      return {
        ...state,
        appState: APP_STATES.EXECUTING,
      };

    case ACTION_TYPES.CANCEL_ACTION:
      return {
        ...state,
        appState: APP_STATES.IDLE,
        parsedIntent: null,
        editableIntent: null,
        partialTranscript: '',
        finalTranscript: '',
      };

    case ACTION_TYPES.EXECUTION_SUCCESS:
      return {
        ...state,
        appState: APP_STATES.SUCCESS,
        successMessage: action.payload,
        // Refresh data
        ledgerEntries: loadLedger(),
        reminders: loadReminders(),
      };

    case ACTION_TYPES.EXECUTION_ERROR:
      return {
        ...state,
        appState: APP_STATES.ERROR,
        errorMessage: action.payload,
      };

    case ACTION_TYPES.RESET:
      return {
        ...state,
        appState: APP_STATES.IDLE,
        partialTranscript: '',
        finalTranscript: '',
        parsedIntent: null,
        editableIntent: null,
        successMessage: '',
        errorMessage: '',
      };

    case ACTION_TYPES.SET_LANGUAGE:
      return {
        ...state,
        language: action.payload,
      };

    case ACTION_TYPES.LOAD_LEDGER:
      return { ...state, ledgerEntries: action.payload };

    case ACTION_TYPES.LOAD_REMINDERS:
      return { ...state, reminders: action.payload };

    case ACTION_TYPES.LOAD_PRODUCTS:
      return { ...state, products: action.payload };

    case ACTION_TYPES.SET_VIEW:
      return { ...state, currentView: action.payload };

    case ACTION_TYPES.SPEECH_ERROR:
      return {
        ...state,
        appState: APP_STATES.ERROR,
        isListening: false,
        errorMessage: action.payload,
      };

    default:
      return state;
  }
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAppReducer() {
  const [state, dispatch] = useReducer(appReducer, null, createInitialState);

  const initializeData = useCallback(() => {
    dispatch({ type: ACTION_TYPES.LOAD_LEDGER, payload: loadLedger() });
    dispatch({ type: ACTION_TYPES.LOAD_REMINDERS, payload: loadReminders() });
    dispatch({ type: ACTION_TYPES.LOAD_PRODUCTS, payload: loadProducts() });
  }, []);

  return { state, dispatch, initializeData };
}
