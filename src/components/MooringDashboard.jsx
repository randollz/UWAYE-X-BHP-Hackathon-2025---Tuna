import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, TrendingUp, Ship, Wind, Waves, CheckCircle, AlertTriangle, Upload, FileText } from 'lucide-react';

const MooringDashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [selectedVessel, setSelectedVessel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lineActions, setLineActions] = useState({});
  const [resolvedLines, setResolvedLines] = useState({});
  const [shipImages, setShipImages] = useState({});
  const [showNameModal, setShowNameModal] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [operatorName, setOperatorName] = useState('');
  const [auditLog, setAuditLog] = useState([]);

  // Load audit log from localStorage
  useEffect(() => {
    const savedLog = localStorage.getItem('mooringAuditLog');
    if (savedLog) {
      try {
        setAuditLog(JSON.parse(savedLog));
      } catch (e) {
        console.error('Error loading audit log:', e);
      }
    }
  }, []);

  // Save audit log to localStorage
  useEffect(() => {
    if (auditLog.length > 0) {
      localStorage.setItem('mooringAuditLog', JSON.stringify(auditLog));
    }
  }, [auditLog]);

  // Add entry to audit log
  const addAuditEntry = (entry) => {
    const auditEntry = {
      ...entry,
      timestamp: new Date().toISOString(),
      id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    setAuditLog(prev => [auditEntry, ...prev]);
  };

  useEffect(() => {
    fetch('/data/data.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load data');
        }
        return response.json();
      })
      .then((jsonData) => {
        setData(jsonData);

        if (jsonData && jsonData.lines && jsonData.lines.length > 0) {
          const firstVesselId = jsonData.lines[0].vesselId;
          setSelectedVessel(firstVesselId);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading data:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const savedImages = localStorage.getItem('shipImages');
    if (savedImages) {
      try {
        setShipImages(JSON.parse(savedImages));
      } catch (e) {
        console.error('Error loading saved images:', e);
      }
    }
  }, []);

  useEffect(() => {
    if (Object.keys(shipImages).length > 0) {
      localStorage.setItem('shipImages', JSON.stringify(shipImages));
    }
  }, [shipImages]);

  const handleImageUpload = (event, vesselId) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setShipImages(prev => ({
          ...prev,
          [vesselId]: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (vesselId) => {
    setShipImages(prev => {
      const updated = { ...prev };
      delete updated[vesselId];
      localStorage.setItem('shipImages', JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    if (!data) return;

    const interval = setInterval(() => {
      setData(prevData => {
        const updatedLines = prevData.lines.map(line => {
          if (resolvedLines[line.lineId]) {
            return line;
          }

          if (line.tension !== null && line.attachedLine) {
            const variation = (Math.random() - 0.5) * 0.5;
            const newTension = Math.max(0, line.tension + variation);
            const newRiskScore = newTension > 0 ? newTension / 11.46 : 0;

            let newZone = 'GREEN';
            if (newRiskScore > 0.7) newZone = 'RED';
            else if (newRiskScore > 0.5) newZone = 'YELLOW';

            return {
              ...line,
              tension: parseFloat(newTension.toFixed(1)),
              riskScore: newRiskScore,
              zone: newZone
            };
          }
          return line;
        });

        return {
          ...prevData,
          lines: updatedLines
        };
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [data, resolvedLines]);

  const getRecommendedAction = (line) => {
    if (!line.attachedLine || line.tension === null) {
      return null;
    }

    if (resolvedLines[line.lineId]) {
      return null;
    }

    const { zone, tension } = line;
    
    if (zone === 'RED') {
      const releaseAmount = Math.round((tension - 6) * 0.3);
      return {
        type: 'release',
        amount: Math.max(1, Math.min(releaseAmount, 5)),
        severity: 'critical',
        severityOrder: 1,
        description: `Release ${Math.max(1, Math.min(releaseAmount, 5))}m to reduce excessive tension`
      };
    } else if (zone === 'YELLOW') {
      if (tension > 7) {
        const releaseAmount = Math.round((tension - 6) * 0.2);
        return {
          type: 'release',
          amount: Math.max(1, releaseAmount),
          severity: 'warning',
          severityOrder: 2,
          description: `Release ${Math.max(1, releaseAmount)}m to prevent escalation`
        };
      } else {
        const tightenAmount = Math.round((6 - tension) * 0.25);
        return {
          type: 'tighten',
          amount: Math.max(1, tightenAmount),
          severity: 'warning',
          severityOrder: 2,
          description: `Tighten ${Math.max(1, tightenAmount)}m to increase stability`
        };
      }
    }
    
    return null;
  };

  const openNameModal = (action, lineId) => {
    setModalAction({ action, lineId });
    setShowNameModal(true);
    setOperatorName('');
  };

  const handleModalSubmit = () => {
    if (!operatorName.trim()) {
      alert('Please enter operator name');
      return;
    }

    const { action, lineId } = modalAction;
    const line = data.lines.find(l => l.lineId === lineId);
    const vessel = vessels[selectedVessel];
    const recommendedAction = getRecommendedAction(line);

    if (action === 'acknowledge') {
      setLineActions(prev => ({
        ...prev,
        [lineId]: { status: 'acknowledged', acknowledgedBy: operatorName.trim() }
      }));

      addAuditEntry({
        action: 'ACKNOWLEDGED',
        lineId: line.lineId,
        hook: line.hook,
        lineType: line.attachedLine,
        bollard: line.bollard,
        vesselId: vessel.vesselId,
        vesselName: vessel.shipName,
        berth: vessel.berth,
        operator: operatorName.trim(),
        severity: line.zone,
        tension: line.tension,
        tensionPercentage: formatTensionPercentage(line.tension),
        recommendation: recommendedAction ? recommendedAction.description : 'N/A',
        rootCauses: line.rootCauses || [],
        systemRecommendation: recommendedAction ? `${recommendedAction.type.toUpperCase()}: ${recommendedAction.amount}m` : 'N/A'
      });
    } else if (action === 'resolve') {
      setLineActions(prev => ({
        ...prev,
        [lineId]: { 
          ...prev[lineId],
          status: 'resolved', 
          resolvedBy: operatorName.trim() 
        }
      }));

      setResolvedLines(prev => ({
        ...prev,
        [lineId]: true
      }));

      const beforeTension = line.tension;
      const beforePercentage = formatTensionPercentage(line.tension);

      setData(prevData => {
        const updatedLines = prevData.lines.map(l => {
          if (l.lineId === lineId) {
            const safeTension = 5.5;
            const safeRiskScore = safeTension / 11.46;

            return {
              ...l,
              tension: safeTension,
              riskScore: safeRiskScore,
              zone: 'GREEN'
            };
          }
          return l;
        });

        return { ...prevData, lines: updatedLines };
      });

      addAuditEntry({
        action: 'RESOLVED',
        lineId: line.lineId,
        hook: line.hook,
        lineType: line.attachedLine,
        bollard: line.bollard,
        vesselId: vessel.vesselId,
        vesselName: vessel.shipName,
        berth: vessel.berth,
        operator: operatorName.trim(),
        acknowledgedBy: lineActions[lineId]?.acknowledgedBy || 'Unknown',
        severity: line.zone,
        tensionBefore: beforeTension,
        tensionAfter: 5.5,
        tensionBeforePercentage: beforePercentage,
        tensionAfterPercentage: formatTensionPercentage(5.5),
        recommendation: recommendedAction ? recommendedAction.description : 'N/A',
        outcome: 'Line stabilized to GREEN zone',
        actionTaken: recommendedAction ? `Operator performed ${recommendedAction.type} operation as recommended` : 'Manual adjustment performed'
      });
    }

    setShowNameModal(false);
    setModalAction(null);
    setOperatorName('');
  };

  const navigateToAuditLog = () => {
    navigate('/safety-audit-trail');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-white text-xl">Loading mooring data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-red-500 text-xl">Error: {error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-white text-xl">No data available</div>
      </div>
    );
  }

  const vessels = {};
  data.lines.forEach(line => {
    if (!vessels[line.vesselId]) {
      vessels[line.vesselId] = {
        vesselId: line.vesselId,
        shipName: line.shipName,
        berth: line.berth,
        movementFactor: line.movementFactor,
        lines: []
      };
    }
    vessels[line.vesselId].lines.push(line);
  });

  const currentVessel = vessels[selectedVessel];
  if (!currentVessel) return null;

  const activeLines = currentVessel.lines.filter(l => l.attachedLine && l.tension !== null);
  const avgTension = activeLines.length > 0
    ? activeLines.reduce((sum, l) => sum + l.tension, 0) / activeLines.length
    : 0;

  const criticalLines = activeLines.filter(l => {
    if (resolvedLines[l.lineId]) return false;
    return l.zone === 'RED' || l.zone === 'YELLOW';
  });
  
  const maxTension = activeLines.length > 0
    ? Math.max(...activeLines.map(l => l.tension))
    : 0;

  const optimalLines = activeLines.filter(l => l.zone === 'GREEN');

  const criticalEvents = activeLines.filter(l => {
    const percentage = (l.tension / 11.46) * 100;
    return percentage > 75;
  }).length;

  const linesByType = {
    HEAD: currentVessel.lines.filter(l => l.attachedLine === 'HEAD'),
    SPRING: currentVessel.lines.filter(l => l.attachedLine === 'SPRING'),
    BREAST: currentVessel.lines.filter(l => l.attachedLine === 'BREAST'),
    STERN: currentVessel.lines.filter(l => l.attachedLine === 'STERN')
  };

  Object.keys(linesByType).forEach(type => {
    linesByType[type].sort((a, b) => {
      const actionA = getRecommendedAction(a);
      const actionB = getRecommendedAction(b);
      
      if (actionA && !actionB) return -1;
      if (!actionA && actionB) return 1;
      
      if (actionA && actionB) {
        return actionA.severityOrder - actionB.severityOrder;
      }
      
      return 0;
    });
  });

  const getStatusColor = (zone) => {
    switch(zone) {
      case 'GREEN': return 'green';
      case 'YELLOW': return 'yellow';
      case 'RED': return 'red';
      default: return 'gray';
    }
  };

  const getStatusLabel = (zone) => {
    switch(zone) {
      case 'GREEN': return 'OPTIMAL';
      case 'YELLOW': return 'ELEVATED';
      case 'RED': return 'CRITICAL';
      default: return 'UNKNOWN';
    }
  };

  const formatTensionPercentage = (tension) => {
    return ((tension / 11.46) * 100).toFixed(1);
  };

  const currentShipImage = shipImages[selectedVessel];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 mb-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="/Tuna.png"
                  className="w-20 h-20 object-contain"
                />
                <h1 className="text-4xl font-bold"> X  BHP - Mooring Safety System</h1>
              </div>
              <p className="text-lg text-white/80">{data.port} Port Operations • Real-Time Monitoring & Prevention</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={navigateToAuditLog}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
              >
                <FileText className="w-5 h-5" />
                Safety Audit Trail
              </button>
              <div className="text-right">
                <div className="text-3xl font-bold text-emerald-400">ACTIVE</div>
                <div className="text-sm text-white/60">All Systems Operational</div>
              </div>
            </div>
          </div>
        </div>

        {/* Name Input Modal */}
        {showNameModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-slate-800 rounded-xl p-6 border border-white/20 max-w-md w-full mx-4">
              <h3 className="text-2xl font-bold text-white mb-4">
                {modalAction?.action === 'acknowledge' ? 'Acknowledge Alert' : 'Resolve Issue'}
              </h3>
              <p className="text-gray-300 mb-4">
                Please enter your name to {modalAction?.action === 'acknowledge' ? 'acknowledge' : 'confirm resolution of'} this alert:
              </p>
              <input
                type="text"
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                placeholder="Enter operator name"
                className="w-full bg-slate-700 text-white p-3 rounded border border-blue-500/30 focus:outline-none focus:border-blue-400 mb-4"
                autoFocus
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleModalSubmit();
                }}
              />
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowNameModal(false);
                    setModalAction(null);
                    setOperatorName('');
                  }}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleModalSubmit}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white/10 backdrop-blur-xl rounded-xl p-4 mb-6 border border-white/20">
          <label className="text-white font-semibold mb-2 block">Select Vessel:</label>
          <select 
            value={selectedVessel}
            onChange={(e) => setSelectedVessel(e.target.value)}
            className="w-full bg-slate-700 text-white p-3 rounded border border-blue-500/30 focus:outline-none focus:border-blue-400"
          >
            {Object.values(vessels).map(vessel => (
              <option key={vessel.vesselId} value={vessel.vesselId}>
                {vessel.shipName} - {vessel.berth} ({vessel.lines.length} lines)
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-xl p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-4">Vessel Information</h3>
            
            <div className="bg-black/20 rounded-lg p-4 mb-4">
              {!currentShipImage ? (
                <label className="block cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, selectedVessel)}
                    className="hidden"
                  />
                  <div className="aspect-video bg-slate-800/50 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600 hover:border-blue-500 transition-colors">
                    <div className="text-center">
                      <Upload className="w-12 h-12 text-slate-500 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">Click to upload image for</p>
                      <p className="text-sm text-white font-semibold mt-1">{currentVessel.shipName}</p>
                      <p className="text-xs text-slate-500 mt-2">Supports: JPG, PNG, GIF</p>
                    </div>
                  </div>
                </label>
              ) : (
                <div className="relative group">
                  <img
                    src={currentShipImage}
                    alt={currentVessel.shipName}
                    className="w-full aspect-video object-cover rounded-lg"
                  />
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-semibold cursor-pointer">
                      Change
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, selectedVessel)}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => handleRemoveImage(selectedVessel)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Vessel Name:</span>
                  <span className="text-white font-semibold">{currentVessel.shipName}</span>
                </div>
              </div>
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Vessel ID:</span>
                  <span className="text-white font-semibold">{currentVessel.vesselId}</span>
                </div>
              </div>
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Berth:</span>
                  <span className="text-white font-semibold">{currentVessel.berth}</span>
                </div>
              </div>
              <div className="bg-black/20 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Movement Factor:</span>
                  <span className="text-white font-semibold">{(currentVessel.movementFactor * 100).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-xl rounded-xl p-6 border border-white/20">
            <h3 className="text-xl font-bold text-white mb-4">Environmental Conditions</h3>
            <div className="space-y-3">
              <div className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Wind className="w-5 h-5 text-orange-400" />
                    <span className="font-bold">Wind Speed</span>
                  </div>
                  <span className="text-xl font-bold">22 knots</span>
                </div>
                <div className="text-sm text-orange-300">⚠️ Forecast: 28 knots (gusts) in 15 min</div>
              </div>

              <div className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Waves className="w-5 h-5 text-blue-400" />
                    <span className="font-bold">Tide Height</span>
                  </div>
                  <span className="text-xl font-bold">2.3m</span>
                </div>
                <div className="text-sm text-blue-300">Rising • Peak: 3.2m in 35 min</div>
              </div>

              <div className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Ship className="w-5 h-5 text-emerald-400" />
                    <span className="font-bold">Cargo Operation</span>
                  </div>
                  <span className="text-xl font-bold">LOADING</span>
                </div>
                <div className="text-sm text-emerald-300">Draft: 14.5m → 16.8m (est 3 hrs)</div>
              </div>

              <div className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-cyan-400" />
                    <span className="font-bold">Current Speed</span>
                  </div>
                  <span className="text-xl font-bold">1.2 knots</span>
                </div>
                <div className="text-sm text-cyan-300">Direction: 145° (steady)</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all">
            <div className="text-white/70 text-sm mb-2">Lines Monitored</div>
            <div className="text-5xl font-bold">{currentVessel.lines.length}</div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 backdrop-blur-xl rounded-xl p-6 border border-emerald-500/30 hover:scale-105 transition-transform">
            <div className="text-emerald-200 text-sm mb-2">Lines in Optimal</div>
            <div className="text-5xl font-bold text-emerald-300">{optimalLines.length}</div>
          </div>
          <div className="bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 rounded-xl p-8 text-center border border-emerald-500/30 mb-6">
            <div className="text-7xl font-bold text-emerald-300 mb-2">{criticalEvents}</div>
            <div className="text-lg text-emerald-200">Critical Events (Lines &gt;75% SWL)</div>
          </div>
        </div>

        {criticalLines.length > 0 && (
          <div className="bg-gradient-to-r from-orange-900/50 to-red-900/50 backdrop-blur-sm rounded-lg p-6 mb-6 border-l-4 border-orange-500">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white mb-2">⚠️ ATTENTION REQUIRED</h3>
                <p className="text-orange-200 mb-3">
                  {criticalLines.length} line{criticalLines.length > 1 ? 's' : ''} require{criticalLines.length === 1 ? 's' : ''} immediate attention
                </p>
                <div className="space-y-2">
                  {criticalLines.map(line => {
                    const recommendedAction = getRecommendedAction(line);
                    const actionState = lineActions[line.lineId];

                    return (
                      <div key={line.lineId} className="bg-slate-800/50 p-3 rounded border border-orange-500/30">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-semibold">{line.hook}</span>
                          <span className={`px-3 py-1 rounded text-sm font-bold ${
                            line.zone === 'RED' ? 'bg-red-500' : 'bg-yellow-500'
                          } text-white`}>
                            {getStatusLabel(line.zone)}
                          </span>
                        </div>
                        <div className="text-orange-200 text-sm mt-1">
                          {line.attachedLine} Line • Tension: {line.tension}t ({formatTensionPercentage(line.tension)}%) • Bollard: {line.bollard}
                        </div>
                        {line.rootCauses && line.rootCauses.length > 0 && (
                          <div className="text-orange-300 text-xs mt-1">
                            Cause: {line.rootCauses.map(cause => cause.replace(/_/g, ' ')).join(', ')}
                          </div>
                        )}
                        
                        {recommendedAction && actionState?.status !== 'resolved' && (
                          <div className="mt-3 bg-slate-900/50 p-3 rounded border border-yellow-500/30">
                            <div className="flex items-start gap-2 mb-2">
                              <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-yellow-300 text-sm font-semibold">
                                  Recommended Action
                                </p>
                                <p className="text-white text-xs mt-1">
                                  {recommendedAction.description}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex gap-2 mt-2">
                              {!actionState ? (
                                <button
                                  onClick={() => openNameModal('acknowledge', line.lineId)}
                                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2 px-3 rounded transition-colors"
                                >
                                  Acknowledge
                                </button>
                              ) : actionState.status === 'acknowledged' ? (
                                <>
                                  <div className="flex-1 bg-blue-600/50 text-blue-200 text-sm font-semibold py-2 px-3 rounded flex flex-col items-center justify-center">
                                    <div className="flex items-center gap-1">
                                      <CheckCircle className="w-4 h-4" />
                                      Acknowledged
                                    </div>
                                    <div className="text-xs text-blue-300 mt-0.5">by {actionState.acknowledgedBy}</div>
                                  </div>
                                  <button
                                    onClick={() => openNameModal('resolve', line.lineId)}
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 px-3 rounded transition-colors"
                                  >
                                    Mark Resolved
                                  </button>
                                </>
                              ) : null}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {Object.entries(linesByType).map(([lineType, lines]) => {
            if (lines.length === 0) return null;

            return (
              <div key={lineType} className="bg-white/10 backdrop-blur-xl rounded-xl p-6 border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">{lineType} LINES</h3>
                <div className="space-y-3">
                  {lines.map(line => {
                    const isActive = line.attachedLine && line.tension !== null;
                    const statusColor = getStatusColor(line.zone);
                    const recommendedAction = getRecommendedAction(line);
                    const actionState = lineActions[line.lineId];
                    const isResolved = resolvedLines[line.lineId];

                    return (
                      <div key={line.lineId} className={`bg-slate-700/50 rounded-lg p-4 border ${
                        isResolved ? 'border-green-500/50' :
                        line.zone === 'RED' ? 'border-red-500/50' : 
                        line.zone === 'YELLOW' ? 'border-yellow-500/50' : 
                        isActive ? 'border-green-500/50' : 'border-gray-500/30'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              isResolved ? 'bg-green-500' :
                              line.zone === 'RED' ? 'bg-red-500' :
                              line.zone === 'YELLOW' ? 'bg-yellow-500' :
                              isActive ? 'bg-green-500' : 'bg-gray-500'
                            } animate-pulse`}></div>
                            <span className="text-white font-semibold">{line.hook}</span>
                          </div>
                          {isActive && (
                            <span className={`px-3 py-1 rounded text-xs font-bold ${
                              isResolved ? 'bg-green-500/80' :
                              line.zone === 'RED' ? 'bg-red-500/80' :
                              line.zone === 'YELLOW' ? 'bg-yellow-500/80' :
                              'bg-green-500/80'
                            } text-white`}>
                              {isResolved ? 'RESOLVED' : getStatusLabel(line.zone)}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <span className="text-gray-400">Bollard:</span>
                            <span className="text-white ml-2">{line.bollard}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">Tension:</span>
                            <span className="text-white ml-2">
                              {isActive ? `${line.tension}t (${formatTensionPercentage(line.tension)}%)` : 'N/A'}
                            </span>
                          </div>
                        </div>

                        {isActive && (
                          <>
                            <div className="mt-3">
                              <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Tension Load</span>
                                <span>{formatTensionPercentage(line.tension)}%</span>
                              </div>
                              <div className="w-full bg-slate-600 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full transition-all duration-500 ${
                                    isResolved ? 'bg-green-500' :
                                    line.zone === 'RED' ? 'bg-red-500' :
                                    line.zone === 'YELLOW' ? 'bg-yellow-500' :
                                    'bg-green-500'
                                  }`}
                                  style={{ width: `${Math.min(100, formatTensionPercentage(line.tension))}%` }}
                                ></div>
                              </div>
                            </div>

                            {line.rootCauses && line.rootCauses.length > 0 && line.rootCauses[0] !== 'nominal_conditions' && !isResolved && (
                              <div className="mt-2 text-xs text-orange-300">
                                ⚠️ {line.rootCauses.map(cause => cause.replace(/_/g, ' ')).join(', ')}
                              </div>
                            )}

                            {isResolved && actionState && (
                              <div className="mt-2 text-xs text-green-300">
                                <div className="flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  <span>Resolved by {actionState.resolvedBy}</span>
                                </div>
                                <div className="ml-4 mt-0.5 text-green-200">
                                  Acknowledged by {actionState.acknowledgedBy}
                                </div>
                              </div>
                            )}

                            {recommendedAction && actionState?.status !== 'resolved' && (
                              <div className={`mt-3 p-2 rounded border ${
                                recommendedAction.severity === 'critical' ? 'bg-red-500/10 border-red-500/30' :
                                'bg-yellow-500/10 border-yellow-500/30'
                              }`}>
                                <div className="flex items-start gap-2 mb-2">
                                  <AlertTriangle className={`w-3 h-3 mt-0.5 flex-shrink-0 ${
                                    recommendedAction.severity === 'critical' ? 'text-red-400' : 'text-yellow-400'
                                  }`} />
                                  <p className="text-xs text-white">
                                    {recommendedAction.description}
                                  </p>
                                </div>
                                
                                <div className="flex gap-2">
                                  {!actionState ? (
                                    <button
                                      onClick={() => openNameModal('acknowledge', line.lineId)}
                                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1.5 px-2 rounded transition-colors"
                                    >
                                      Acknowledge
                                    </button>
                                  ) : actionState.status === 'acknowledged' ? (
                                    <>
                                      <div className="flex-1 bg-blue-600/50 text-blue-200 text-xs font-semibold py-1.5 px-2 rounded flex flex-col items-center justify-center">
                                        <div className="flex items-center gap-1">
                                          <CheckCircle className="w-3 h-3" />
                                          Acknowledged
                                        </div>
                                        <div className="text-[10px] text-blue-300">by {actionState.acknowledgedBy}</div>
                                      </div>
                                      <button
                                        onClick={() => openNameModal('resolve', line.lineId)}
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold py-1.5 px-2 rounded transition-colors"
                                      >
                                        Resolved
                                      </button>
                                    </>
                                  ) : null}
                                </div>
                              </div>
                            )}
                          </>
                        )}

                        {!isActive && (
                          <div className="mt-2 text-xs text-gray-400">
                            Status: {line.attachedLine ? 'Sensor fault' : 'Not in use'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MooringDashboard;
