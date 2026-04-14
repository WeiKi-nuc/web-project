const axios = require('axios');

const STEAM_API_BASE = 'https://api.steampowered.com';

const getPlayerSummaries = async (steamId) => {
  try {
    const response = await axios.get(`${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v0002/`, {
      params: {
        key: process.env.STEAM_API_KEY,
        steamids: steamId
      }
    });
    
    return response.data.response.players[0];
  } catch (error) {
    console.error('Steam API Error:', error.message);
    throw new Error('Failed to fetch Steam user data');
  }
};

const getAssetPrices = async (appId = 730) => {
  try {
    const response = await axios.get(`https://steamcommunity.com/market/priceoverview/`, {
      params: {
        appid: appId,
        currency: 3,
        market_hash_name: 'AK-47 | Redline (Field-Tested)'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Steam Market API Error:', error.message);
    return null;
  }
};

const validateTradeOffer = async (tradeUrl) => {
  try {
    const urlPattern = /^https:\/\/steamcommunity\.com\/tradeoffer\/new\/\?partner=(\d+)&token=([A-Za-z0-9_-]+)$/;
    const match = tradeUrl.match(urlPattern);
    if (!match) {
      return { valid: false, error: 'Invalid trade URL format' };
    }
    return { valid: true, partner: match[1], token: match[2] };
  } catch (error) {
    console.error('Trade URL validation error:', error);
    return { valid: false, error: 'Failed to validate trade URL' };
  }
};

const getInventory = async (steamId, appId = 730) => {
  try {
    const response = await axios.get(
      `https://steamcommunity.com/inventory/${steamId}/${appId}/2`,
      { timeout: 10000 }
    );
    return response.data;
  } catch (error) {
    console.error('Steam Inventory API Error:', error.message);
    throw new Error('Failed to fetch inventory. Profile may be private.');
  }
};

module.exports = {
  getPlayerSummaries,
  getAssetPrices,
  validateTradeOffer,
  getInventory
};
