// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title TroiaNFTMarketplace
 * @notice Polygon ve Base ağları için düşük gas ücretli, otomatik komisyon ve
 *         üretici telif payı (royalty) dağıtan Web3 NFT Pazaryeri kontratı.
 */
contract TroiaNFTMarketplace {
    address public owner;
    address payable public feeRecipient;
    uint96 public platformFeeBps; // Örn: 350 = %3.50 platform komisyonu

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

    event ItemMintedAndListed(
        uint256 indexed tokenId,
        address indexed creator,
        uint256 priceWei,
        uint96 royaltyBps,
        string tokenURI
    );
    event ItemSold(
        uint256 indexed tokenId,
        address indexed buyer,
        address indexed seller,
        uint256 grossPrice,
        uint256 platformFee,
        uint256 royaltyAmount
    );
    event PlatformConfigUpdated(address feeRecipient, uint96 platformFeeBps);

    modifier onlyOwner() {
        require(msg.sender == owner, "Sadece kontrat sahibi");
        _;
    }

    constructor(address payable _feeRecipient, uint96 _platformFeeBps) {
        require(_feeRecipient != address(0), "Gecersiz cuzdan");
        require(_platformFeeBps <= 1500, "Maksimum %15 komisyon");
        owner = msg.sender;
        feeRecipient = _feeRecipient;
        platformFeeBps = _platformFeeBps;
    }

    function mintAndList(
        string calldata tokenURI,
        uint256 priceWei,
        uint96 royaltyBps
    ) external returns (uint256 tokenId) {
        require(priceWei > 0, "Fiyat 0 olamaz");
        require(royaltyBps <= 2000, "Maksimum %20 telif");

        tokenId = _nextTokenId++;
        ownerOf[tokenId] = msg.sender;

        listings[tokenId] = Listing({
            tokenId: tokenId,
            seller: payable(msg.sender),
            creator: payable(msg.sender),
            royaltyBps: royaltyBps,
            priceWei: priceWei,
            active: true,
            tokenURI: tokenURI
        });

        emit ItemMintedAndListed(tokenId, msg.sender, priceWei, royaltyBps, tokenURI);
    }

    function buyItem(uint256 tokenId) external payable {
        Listing storage item = listings[tokenId];
        require(item.active, "Ilan aktif degil");
        require(msg.value == item.priceWei, "Hatali odeme tutari");

        item.active = false;
        address payable previousSeller = item.seller;
        ownerOf[tokenId] = msg.sender;

        // 1) Platform komisyonu doğrudan site sahibinin (senin) cüzdanına gider
        uint256 platformFee = (msg.value * platformFeeBps) / 10000;
        // 2) İkincil satışsa üretici telif payı hesaplanır
        uint256 royaltyFee = previousSeller != item.creator
            ? (msg.value * item.royaltyBps) / 10000
            : 0;
        uint256 sellerPayout = msg.value - platformFee - royaltyFee;

        if (platformFee > 0) {
            (bool okFee, ) = feeRecipient.call{value: platformFee}("");
            require(okFee, "Komisyon aktarimi basarisiz");
        }
        if (royaltyFee > 0) {
            (bool okRoyalty, ) = item.creator.call{value: royaltyFee}("");
            require(okRoyalty, "Telif aktarimi basarisiz");
        }
        (bool okSeller, ) = previousSeller.call{value: sellerPayout}("");
        require(okSeller, "Satici odemesi basarisiz");

        emit ItemSold(tokenId, msg.sender, previousSeller, msg.value, platformFee, royaltyFee);
    }

    function updatePlatformConfig(
        address payable _newRecipient,
        uint96 _newFeeBps
    ) external onlyOwner {
        require(_newRecipient != address(0), "Gecersiz adres");
        require(_newFeeBps <= 1500, "Maksimum %15");
        feeRecipient = _newRecipient;
        platformFeeBps = _newFeeBps;
        emit PlatformConfigUpdated(_newRecipient, _newFeeBps);
    }
}
