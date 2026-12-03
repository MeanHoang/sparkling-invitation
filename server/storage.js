// Picks where invitations are stored: Firestore when serviceAccount.json exists and the database answers, otherwise JSON files in data/.
// Everything else in the server imports from here and never knows which one is in use.
import { isFirestoreConfigured, listDocuments } from './firestore.js';
import * as jsonStorage from './storageJson.js';
import * as firestoreStorage from './storageFirestore.js';

export const EVENT_TYPES = jsonStorage.EVENT_TYPES;

let chosenStorage = null;

export const createInvitationRecord = (...args) => use('createInvitationRecord', args);
export const updateInvitationRecord = (...args) => use('updateInvitationRecord', args);
export const findInvitationRecordById = (...args) => use('findInvitationRecordById', args);
export const renameInvitationRecord = (...args) => use('renameInvitationRecord', args);
export const recordAdminAttempt = (...args) => use('recordAdminAttempt', args);
export const listSecurityEvents = (...args) => use('listSecurityEvents', args);
export const clearSecurityEvents = (...args) => use('clearSecurityEvents', args);
export const deleteInvitationRecord = (...args) => use('deleteInvitationRecord', args);
export const listInvitationRecords = (...args) => use('listInvitationRecords', args);
export const addRsvpRecord = (...args) => use('addRsvpRecord', args);
export const listRsvpRecords = (...args) => use('listRsvpRecords', args);
export const recordEventRecord = (...args) => use('recordEventRecord', args);
export const getStatsRecord = (...args) => use('getStatsRecord', args);

export async function describeStorage() {
  await chooseStorage();
  return chosenStorage.name;
}

async function use(functionName, args) {
  await chooseStorage();
  return chosenStorage.module[functionName](...args);
}

async function chooseStorage() {
  if (chosenStorage) return;
  if (await isFirestoreConfigured()) {
    try {
      await listDocuments('invitations');
      chosenStorage = { name: 'firestore', module: firestoreStorage };
      console.log('[storage] Firestore');
      return;
    } catch (error) {
      console.warn('[storage] Firestore not usable, using JSON files instead:', String(error.message).split('\n')[0]);
    }
  }
  chosenStorage = { name: 'json', module: jsonStorage };
  console.log('[storage] JSON files in data/');
}
