import { useState, useEffect, useRef } from 'react';
import './TapPage.css';

export const TapPage = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [coins, setCoins] = useState(0);
  const [tapPower, setTapPower] = useState(1);
  const [autoClickerLevel, setAutoClickerLevel] = useState(0);
  const [tapEffects, setTapEffects] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [earWiggle, setEarWiggle] = useState(false);
  const [eyeBlink, setEyeBlink] = useState(false);
  const [particles, setParticles] = useState([]);
  const [flyCoin, setFlyCoin] = useState(null);
  const [eggShake, setEggShake] = useState(false);
  const [eggParticles, setEggParticles] = useState([]);
  
  const [selectedSkin, setSelectedSkin] = useState('default');
  const [ownedSkins, setOwnedSkins] = useState(['default']);
  const [skinFlash, setSkinFlash] = useState(null);
  
  const [eggTimer, setEggTimer] = useState(null);
  const [eggReady, setEggReady] = useState(false);
  const [eggResult, setEggResult] = useState(null);
  
  const [referralCount, setReferralCount] = useState(0);
  const [referralEarnings, setReferralEarnings] = useState(0);
  const [boostEndTime, setBoostEndTime] = useState(0);
  const [stars, setStars] = useState(0);
  
  const rabbitRef = useRef(null);
  
  const skins = {
    default: { name: 'OG Bunny', emoji: '🐰', price: 0, priceStars: 0 },
    cap: { name: 'Кепка', emoji: '🧢', price: 100, priceStars: 0 },
    chain: { name: 'Цепь', emoji: '⛓️', price: 500, priceStars: 0 },
    sneakers: { name: 'Кроссовки', emoji: '👟', price: 1000, priceStars: 0 },
    supreme: { name: 'Supreme', emoji: '🟥', price: 0, priceStars: 10 },
    golden: { name: 'Золотой', emoji: '🌟', price: 0, priceStars: 50 }
  };
  
  const premiumSkins = ['supreme', 'golden'];

  useEffect(() => {
    const saved = localStorage.getItem('bunnyData');
    if (saved) {
      const data = JSON.parse(saved);
      setCoins(data.coins || 0);
      setTapPower(data.tapPower || 1);
      setAutoClickerLevel(data.autoClickerLevel || 0);
      setSelectedSkin(data.selectedSkin || 'default');
      setOwnedSkins(data.ownedSkins || ['default']);
      setReferralCount(data.referralCount || 0);
      setReferralEarnings(data.referralEarnings || 0);
      setStars(data.stars || 0);
      setBoostEndTime(data.boostEndTime || 0);
    }
    
    const lastEggOpen = localStorage.getItem('lastEggOpen');
    if (lastEggOpen) {
      const timeLeft = 30 * 60 * 1000 - (Date.now() - parseInt(lastEggOpen));
      if (timeLeft > 0) {
        setEggTimer(timeLeft);
        startEggTimer(timeLeft);
      } else {
        setEggReady(true);
      }
    } else {
      setEggReady(true);
    }
    
    // Моргание каждые 3 секунды
    const blinkInterval = setInterval(() => {
      setEyeBlink(true);
      setTimeout(() => setEyeBlink(false), 150);
    }, 3000);
    
    return () => clearInterval(blinkInterval);
  }, []);

  useEffect(() => {
    localStorage.setItem('bunnyData', JSON.stringify({
      coins, tapPower, autoClickerLevel, selectedSkin, ownedSkins,
      referralCount, referralEarnings, stars, boostEndTime
    }));
  }, [coins, tapPower, autoClickerLevel, selectedSkin, ownedSkins, referralCount, referralEarnings, stars, boostEndTime]);

  useEffect(() => {
    if (autoClickerLevel === 0) return;
    const interval = setInterval(() => {
      const currentBoost = boostEndTime > Date.now() ? 2 : 1;
      setCoins(prev => prev + tapPower * currentBoost);
    }, 1000 / autoClickerLevel);
    return () => clearInterval(interval);
  }, [autoClickerLevel, tapPower, boostEndTime]);

  const startEggTimer = (duration) => {
    const endTime = Date.now() + duration;
    const interval = setInterval(() => {
      const remaining = endTime - Date.now();
      if (remaining <= 0) {
        clearInterval(interval);
        setEggTimer(null);
        setEggReady(true);
      } else {
        setEggTimer(remaining);
      }
    }, 1000);
  };

  const addParticles = (x, y) => {
    const newParticles = [];
    for (let i = 0; i < 12; i++) {
      newParticles.push({
        id: Date.now() + Math.random() + i,
        x,
        y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 3,
        life: 1
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => setParticles([]), 600);
  };

  const addFlyCoin = (x, y) => {
    setFlyCoin({ id: Date.now(), x, y });
    setTimeout(() => setFlyCoin(null), 500);
  };

  const openEgg = () => {
    if (!eggReady) return;
    setEggShake(true);
    setTimeout(() => setEggShake(false), 400);
    
    const eggParts = [];
    for (let i = 0; i < 15; i++) {
      eggParts.push({ id: Date.now() + i, x: Math.random() * 200 + 100, y: Math.random() * 150 + 120 });
    }
    setEggParticles(eggParts);
    setTimeout(() => setEggParticles([]), 800);
    
    const rand = Math.random();
    let reward = '';
    let rewardValue = 0;
    
    if (rand < 0.5) {
      rewardValue = Math.floor(Math.random() * 500) + 100;
      setCoins(prev => prev + rewardValue);
      reward = `${rewardValue} монет`;
    } else if (rand < 0.8) {
      setBoostEndTime(Date.now() + 60 * 1000);
      reward = 'x2 тап на 1 минуту';
    } else if (rand < 0.95) {
      const newSkin = 'sneakers';
      if (!ownedSkins.includes(newSkin)) {
        setOwnedSkins(prev => [...prev, newSkin]);
        reward = 'скин Кроссовки';
      } else {
        reward = '100 монет (скин уже есть)';
        setCoins(prev => prev + 100);
      }
    } else {
      setAutoClickerLevel(prev => prev + 1);
      reward = '+1 уровень авто-кликера';
    }
    
    setEggResult(reward);
    setTimeout(() => setEggResult(null), 3000);
    setEggReady(false);
    localStorage.setItem('lastEggOpen', Date.now().toString());
    startEggTimer(30 * 60 * 1000);
  };

  const handleTap = (e) => {
    e.preventDefault();
    const currentBoost = boostEndTime > Date.now() ? 2 : 1;
    const earned = tapPower * currentBoost;
    setCoins(prev => prev + earned);
    
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    
    setTapEffects(prev => [...prev, { id: Date.now(), x, y, value: earned }]);
    setTimeout(() => setTapEffects(prev => prev.filter(e => e.id !== Date.now())), 500);
    
    addParticles(clientX, clientY);
    addFlyCoin(clientX, clientY);
    
    setIsAnimating(true);
    setEarWiggle(true);
    setTimeout(() => {
      setIsAnimating(false);
      setEarWiggle(false);
    }, 150);
  };

  const buyUpgrade = (type) => {
    if (type === 'tapPower') {
      const price = tapPower * 100;
      if (coins >= price) {
        setCoins(prev => prev - price);
        setTapPower(prev => prev + 1);
      }
    } else if (type === 'autoClicker') {
      const price = (autoClickerLevel + 1) * 500;
      if (coins >= price && autoClickerLevel < 10) {
        setCoins(prev => prev - price);
        setAutoClickerLevel(prev => prev + 1);
      }
    }
  };

  const buySkin = (skinId) => {
    const skin = skins[skinId];
    if (ownedSkins.includes(skinId)) return;
    
    if (premiumSkins.includes(skinId)) {
      if (stars >= skin.priceStars) {
        setStars(prev => prev - skin.priceStars);
        setOwnedSkins(prev => [...prev, skinId]);
        setSkinFlash(skinId);
        setTimeout(() => setSkinFlash(null), 300);
      }
    } else {
      if (coins >= skin.price) {
        setCoins(prev => prev - skin.price);
        setOwnedSkins(prev => [...prev, skinId]);
        setSkinFlash(skinId);
        setTimeout(() => setSkinFlash(null), 300);
      }
    }
  };

  const selectSkin = (skinId) => {
    if (ownedSkins.includes(skinId)) {
      setSelectedSkin(skinId);
      setSkinFlash(skinId);
      setTimeout(() => setSkinFlash(null), 300);
    }
  };

  const generateReferralLink = () => {
    const userId = localStorage.getItem('bunnyUserId') || Math.random().toString(36).substring(7);
    if (!localStorage.getItem('bunnyUserId')) localStorage.setItem('bunnyUserId', userId);
    return `https://t.me/BunnyBucksBot?start=${userId}`;
  };

  const formatTime = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="tap-page">
      <div className="top-bar">
        <div className="coins-counter" onClick={() => setActiveTab('home')}>
          <span className="coin-icon">💰</span>
          <span className="coins-amount">{coins.toLocaleString()}</span>
        </div>
        <div className="stars-counter" onClick={() => setActiveTab('shop')}>
          <span className="star-icon">⭐</span>
          <span className="stars-amount">{stars}</span>
        </div>
      </div>
      
      {eggReady ? (
        <div className={`egg-container ${eggShake ? 'shake' : ''}`} onClick={openEgg}>
          <div className="egg">🥚</div>
          <span>Открыть яйцо!</span>
        </div>
      ) : eggTimer && (
        <div className="egg-timer">
          <span>🥚 следующее яйцо: {formatTime(eggTimer)}</span>
        </div>
      )}
      
      {eggResult && <div className="egg-result">{eggResult}</div>}
      
      {activeTab === 'home' && (
        <div className="home-container">
          <div 
            ref={rabbitRef}
            className={`rabbit-container ${isAnimating ? 'bounce' : ''}`}
            onClick={handleTap}
            onTouchStart={handleTap}
          >
            <div className="rabbit">
              <div className={`ears ${earWiggle ? 'wiggle' : ''}`}>
                <div className="ear left"></div>
                <div className="ear right"></div>
              </div>
              <div className="face">
                <div className={`eyes ${eyeBlink ? 'blink' : ''}`}>
                  <div className="eye left"></div>
                  <div className="eye right"></div>
                  <div className="eye-glow"></div>
                </div>
                <div className="dollar-sign">{skins[selectedSkin]?.emoji || '🐰'}</div>
              </div>
              <div className="chain">⛓️</div>
              <div className="sneakers">👟</div>
            </div>
          </div>
          
          {boostEndTime > Date.now() && (
            <div className="boost-indicator">⚡ БУСТЕР x2 ⚡</div>
          )}
        </div>
      )}
      
      {activeTab === 'shop' && (
        <div className="shop-panel">
          <h3>🎨 СКИНЫ</h3>
          <div className="skins-grid">
            {Object.entries(skins).map(([id, skin]) => (
              <div 
                key={id} 
                className={`skin-item ${ownedSkins.includes(id) ? 'owned' : ''} ${selectedSkin === id ? 'selected' : ''} ${premiumSkins.includes(id) ? 'premium' : ''} ${skinFlash === id ? 'flash' : ''}`}
                onClick={() => ownedSkins.includes(id) ? selectSkin(id) : buySkin(id)}
              >
                <span className="skin-emoji">{skin.emoji}</span>
                <span className="skin-name">{skin.name}</span>
                {!ownedSkins.includes(id) && (
                  <span className="skin-price">
                    {premiumSkins.includes(id) ? `${skin.priceStars}⭐` : `${skin.price}💰`}
                  </span>
                )}
                {selectedSkin === id && <span className="skin-check">✓</span>}
              </div>
            ))}
          </div>
          
          <h3>⚡ УЛУЧШЕНИЯ</h3>
          <div className="upgrades-list">
            <div className="upgrade-item">
              <span>💪 Сила тапа: {tapPower} монет</span>
              <button onClick={() => buyUpgrade('tapPower')}>Улучшить за {tapPower * 100}💰</button>
            </div>
            <div className="upgrade-item">
              <span>🤖 Авто-кликер: {autoClickerLevel}/10 ур.</span>
              <button onClick={() => buyUpgrade('autoClicker')}>Улучшить за {(autoClickerLevel + 1) * 500}💰</button>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'friends' && (
        <div className="friends-panel">
          <h3>👥 ПРИГЛАСИ ДРУГА</h3>
          <p>Приглашай друзей и получай 10% от их монет навсегда!</p>
          <div className="referral-stats">
            <div>👥 Друзей: {referralCount}</div>
            <div>💰 Заработано: {referralEarnings}</div>
          </div>
          <button className="referral-btn" onClick={() => navigator.clipboard.writeText(generateReferralLink())}>
            🔗 Скопировать ссылку
          </button>
        </div>
      )}
      
      <div className="bottom-nav">
        <button className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
          🏠
        </button>
        <button className={`nav-btn ${activeTab === 'shop' ? 'active' : ''}`} onClick={() => setActiveTab('shop')}>
          🛒
        </button>
        <button className={`nav-btn ${activeTab === 'friends' ? 'active' : ''}`} onClick={() => setActiveTab('friends')}>
          👥
        </button>
      </div>
      
      {tapEffects.map(effect => (
        <div key={effect.id} className="tap-effect" style={{ left: effect.x, top: effect.y }}>
          +{effect.value}
        </div>
      ))}
      
      {particles.map(p => (
        <div key={p.id} className="particle" style={{ left: p.x, top: p.y }}>✨</div>
      ))}
      
      {flyCoin && (
        <div className="fly-coin" style={{ left: flyCoin.x, top: flyCoin.y }}>💰</div>
      )}
      
      {eggParticles.map(p => (
        <div key={p.id} className="egg-particle" style={{ left: p.x, top: p.y }}>🥚</div>
      ))}
    </div>
  );
};