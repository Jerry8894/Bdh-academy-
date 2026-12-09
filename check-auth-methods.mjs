import { Account } from 'appwrite'

for (const name of [
  'createEmailPasswordSession',
  'createRecovery',
  'updateRecovery'
]) {
  console.log('\n' + name)
  console.log(Account.prototype[name].toString().slice(0, 900))
}
