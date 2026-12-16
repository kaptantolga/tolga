export const SOLIDITY_CONTRACT_SOURCE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * TroiaNFTMarketplace — Polygon & Base Otomatik Komisyonlu Kontrat
 * Her satışta (price * platformFeeBps / 10000) tutarını anında senin cüzdanına gönderir.
 */
contract TroiaNFTMarketplace {
    address public owner;
    address payable public feeRecipient;
    uint96 public platformFeeBps; // 350 = %3.50 komisyon

    uint256 private _nextTokenId = 1;

    struct Listing {
        uint256 tokenId;
        address payable seller;
        address payable creator;
        uint96 royaltyBps;
        uint256 priceWei;
        bool active;
        string tokenURI;
    }

    mapping(uint256 => address) public ownerOf;
    mapping(uint256 => Listing) public listings;

    constructor(address payable _feeRecipient, uint96 _platformFeeBps) {
        owner = msg.sender;
        feeRecipient = _feeRecipient;
        platformFeeBps = _platformFeeBps;
    }

    function mintAndList(string calldata tokenURI, uint256 priceWei, uint96 royaltyBps)
        external returns (uint256 tokenId)
    {
        require(priceWei > 0 && royaltyBps <= 2000, "Gecersiz parametre");
        tokenId = _nextTokenId++;
        ownerOf[tokenId] = msg.sender;
        listings[tokenId] = Listing(
            tokenId, payable(msg.sender), payable(msg.sender),
            royaltyBps, priceWei, true, tokenURI
        );
    }

    function buyItem(uint256 tokenId) external payable {
        Listing storage item = listings[tokenId];
        require(item.active && msg.value == item.priceWei, "Satis hatasi");
        item.active = false;
        ownerOf[tokenId] = msg.sender;

        uint256 platformFee = (msg.value * platformFeeBps) / 10000;
        uint256 royaltyFee = item.seller != item.creator
            ? (msg.value * item.royaltyBps) / 10000 : 0;
        uint256 sellerNet = msg.value - platformFee - royaltyFee;

        if (platformFee > 0) feeRecipient.transfer(platformFee);
        if (royaltyFee > 0) item.creator.transfer(royaltyFee);
        item.seller.transfer(sellerNet);
    }
}`;
