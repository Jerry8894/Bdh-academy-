import { Account } from 'appwrite'

console.log(
  Object.getOwnPropertyNames(Account.prototype)
    .filter(name => name.toLowerCase().includes('email') ||
                    name.toLowerCase().includes('recover') ||
                    name.toLowerCase().includes('session'))
)
