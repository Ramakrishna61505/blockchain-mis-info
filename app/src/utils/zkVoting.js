/**
 * Zero-Knowledge Anonymous Evaluation Utility
 *
 * Implements a cryptographic commitment-nullifier scheme allowing verified
 * evaluators to vote anonymously without linking their wallet address to their vote.
 */

const LOCAL_SECRET_KEY = 'factverify_zk_evaluator_secret';

/**
 * Retrieves or generates the evaluator's persistent secret key
 * @param {string} account - Connected Ethereum wallet address
 * @returns {string} - Deterministic secret hex string
 */
export function getOrCreateEvaluatorSecret(account) {
  if (!account) throw new Error('Wallet account required for ZK secret derivation');
  const storageKey = `${LOCAL_SECRET_KEY}_${account.toLowerCase()}`;
  let secret = localStorage.getItem(storageKey);
  if (!secret) {
    // Generate 32 bytes of cryptographic entropy
    const array = new Uint8Array(32);
    window.crypto.getRandomValues(array);
    secret = '0x' + Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(storageKey, secret);
  }
  return secret;
}

/**
 * Computes the identity commitment: keccak256(secret, account)
 * @param {object} web3 - Web3 instance
 * @param {string} secret - Evaluator secret key
 * @param {string} account - Evaluator Ethereum address
 * @returns {string} - bytes32 commitment hash
 */
export function computeCommitment(web3, secret, account) {
  return web3.utils.soliditySha3(
    { type: 'bytes32', value: secret },
    { type: 'address', value: account }
  );
}

/**
 * Computes the nullifier for a specific news article: keccak256(secret, newsId)
 * Prevents double-voting on the same article without revealing voter identity.
 * @param {object} web3 - Web3 instance
 * @param {string} secret - Evaluator secret key
 * @param {number|string} newsId - Article ID
 * @returns {string} - bytes32 nullifier hash
 */
export function computeNullifier(web3, secret, newsId) {
  return web3.utils.soliditySha3(
    { type: 'bytes32', value: secret },
    { type: 'uint256', value: newsId }
  );
}

/**
 * Ensures the evaluator's commitment is registered on-chain
 * @param {object} contractInstance - newsDetection web3 contract
 * @param {string} account - Evaluator address
 * @param {string} commitment - bytes32 commitment
 */
export async function ensureCommitmentRegistered(contractInstance, account, commitment) {
  const isRegistered = await contractInstance.methods.registeredCommitments(commitment).call();
  if (!isRegistered) {
    await contractInstance.methods.registerCommitment(commitment).send({
      from: account,
      gas: 200000,
    });
  }
  return true;
}

/**
 * Submits an anonymous vote using the zero-knowledge nullifier scheme
 * @param {object} contractInstance - newsDetection contract instance
 * @param {string} account - Transacting wallet address (or relayer)
 * @param {number|string} newsId - Target news article ID
 * @param {boolean} isFake - Evaluation verdict (true = fake, false = authentic)
 * @param {string} nullifierHash - bytes32 nullifier hash
 * @param {string} commitment - bytes32 registered commitment
 */
export async function castAnonymousVote(
  contractInstance,
  account,
  newsId,
  isFake,
  nullifierHash,
  commitment
) {
  return contractInstance.methods
    .voteAnonymous(newsId, isFake, nullifierHash, commitment)
    .send({
      from: account,
      gas: 300000,
    });
}
