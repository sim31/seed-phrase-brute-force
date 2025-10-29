const { HDNodeWallet, getAddress } = require('ethers');
const fs = require('fs');

const words = String(fs.readFileSync('./english.txt')).split('\n');
const placeholder = /\bx\b/;

const phrase = process.env.SEED_PHRASE;
const target = getAddress(process.env.TARGET);

const derivationPath = process.env.DERIVATION_PATH || "m/44'/60'/0'/0/0";

if (phrase.split(' ').length !== 12) {
  throw new Error('incorrect seed phrase length');
}

// let wallet = HDNodeWallet.fromPhrase(phrase, undefined, derivationPath);
// console.log("derivation path: ", derivationPath);
// console.log("address: ", wallet.address);


for (let i = 0; i < 12; i++) {
  const newPhrase = phrase.split(' ').map((word, idx) => idx === i ? 'x' : word).join(' ');
  console.log("try: ", newPhrase);
  findWords(newPhrase);
}

function findWords(phrase) {
  const count = phrase.split(' ').reduce((acc, el) => acc + (el.match(placeholder) ? 1 : 0), 0);

  for (let i = 0n; i < BigInt(words.length) ** BigInt(count); i++) {
    let testPhrase = phrase;

    for (let j = 0; j < count; j++) {
      const index = i / (BigInt(words.length) ** BigInt(j)) % BigInt(words.length);
      testPhrase = testPhrase.replace(placeholder, words[index]);
    }

    let address;

    try {
      wallet = HDNodeWallet.fromPhrase(testPhrase, undefined, derivationPath);
      address = wallet.address;
      // console.log("Address: ", address);
    } catch (e) {
      // probably invalid checksum
      //console.log("Invalid checksum");
      continue;
    }

    if (getAddress(address) === target) {
      console.log(testPhrase);
      process.exit(0);
    }

    //console.log("Attempt: ", i);
  }

  console.log('matching seed not found');
}


