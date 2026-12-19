// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CredentialStore
 * @notice Stores SHA-256 hashes of student credentials on-chain.
 *         Once recorded, a hash is immutable — this is the trust guarantee.
 * @dev Deployed on Polygon Amoy testnet for VerifID (Brainwave 2026)
 */
contract CredentialStore {
    // hash → timestamp of storage (0 means not stored)
    mapping(bytes32 => uint256) public credentials;
    // hash → address that stored it
    mapping(bytes32 => address) public storedBy;

    event CredentialStored(
        bytes32 indexed hash,
        uint256 timestamp,
        address indexed by
    );

    /**
     * @notice Store a credential hash on-chain. Can only be called once per hash.
     * @param hash SHA-256 hash of the credential metadata (as bytes32)
     */
    function storeCredential(bytes32 hash) external {
        require(credentials[hash] == 0, "CredentialStore: already stored");
        credentials[hash] = block.timestamp;
        storedBy[hash] = msg.sender;
        emit CredentialStored(hash, block.timestamp, msg.sender);
    }

    /**
     * @notice Verify whether a credential hash exists on-chain.
     * @param hash The bytes32 hash to verify
     * @return exists  true if the hash was previously stored
     * @return timestamp  block timestamp when it was stored (0 if not found)
     * @return recorder  address that stored the hash
     */
    function verifyCredential(bytes32 hash)
        external
        view
        returns (
            bool exists,
            uint256 timestamp,
            address recorder
        )
    {
        timestamp = credentials[hash];
        exists = timestamp > 0;
        recorder = storedBy[hash];
    }

    /**
     * @notice Batch verify multiple hashes in a single call.
     */
    function batchVerify(bytes32[] calldata hashes)
        external
        view
        returns (bool[] memory results, uint256[] memory timestamps)
    {
        results = new bool[](hashes.length);
        timestamps = new uint256[](hashes.length);
        for (uint256 i = 0; i < hashes.length; i++) {
            timestamps[i] = credentials[hashes[i]];
            results[i] = timestamps[i] > 0;
        }
    }
}
