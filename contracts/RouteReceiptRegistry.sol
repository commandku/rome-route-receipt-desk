// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

/// @title Rome Route Receipt Registry
/// @notice A tiny Hadrian testnet registry for verifiable route readiness receipts.
/// @dev Receipts are public testnet records only. They carry no token, reward, or eligibility promise.
contract RouteReceiptRegistry {
    enum Lane {
        EvmToRome,
        SolanaToRome,
        RomeToEvm,
        RomeToSolana
    }

    struct Receipt {
        address account;
        Lane lane;
        bytes32 routeHash;
        uint64 recordedAt;
    }

    Receipt[] private _receipts;
    mapping(address => uint256) public receiptCountOf;
    mapping(address => uint256) public lastReceiptIdOf;

    event RouteReceiptRecorded(
        uint256 indexed receiptId,
        address indexed account,
        Lane lane,
        bytes32 routeHash,
        uint64 recordedAt
    );

    error EmptyRouteHash();

    /// @notice Record one route readiness check as a public testnet receipt.
    /// @param lane The route direction the user checked.
    /// @param routeHash Hash of the public route details checked in the app.
    /// @return receiptId The new receipt identifier, starting at 1.
    function recordRouteCheck(Lane lane, bytes32 routeHash) external returns (uint256 receiptId) {
        if (routeHash == bytes32(0)) revert EmptyRouteHash();

        receiptId = _receipts.length + 1;
        uint64 recordedAt = uint64(block.timestamp);
        _receipts.push(Receipt({account: msg.sender, lane: lane, routeHash: routeHash, recordedAt: recordedAt}));
        receiptCountOf[msg.sender] += 1;
        lastReceiptIdOf[msg.sender] = receiptId;

        emit RouteReceiptRecorded(receiptId, msg.sender, lane, routeHash, recordedAt);
    }

    function totalReceipts() external view returns (uint256) {
        return _receipts.length;
    }

    function getReceipt(uint256 receiptId) external view returns (Receipt memory) {
        require(receiptId > 0 && receiptId <= _receipts.length, "receipt not found");
        return _receipts[receiptId - 1];
    }
}
