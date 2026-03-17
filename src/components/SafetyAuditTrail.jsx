import React, { useState } from 'react';
import { FileText, AlertCircle, CheckCircle, XCircle, Clock, User, Ship, Anchor, TrendingUp, Filter, Download, Search, ArrowLeft, AlertTriangle } from 'lucide-react';

const SafetyAuditTrail = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [filterAction, setFilterAction] = useState('ALL');
  const [filterVessel, setFilterVessel] = useState('ALL');

  // Hardcoded professional audit trail data
  const auditData = [
    {
      id: 'audit_1699887234001',
      timestamp: '2025-11-13T17:23:45.000Z',
      action: 'RESOLVED',
      lineId: 'L001',
      hook: 'H1-FWD-PORT',
      lineType: 'HEAD',
      bollard: 'B-101',
      vesselId: 'V001',
      vesselName: 'MV IRON CHIEFTAIN',
      berth: 'Berth 3A',
      operator: 'Sarah Mitchell',
      acknowledgedBy: 'James Chen',
      severity: 'RED',
      tensionBefore: 9.8,
      tensionAfter: 5.5,
      tensionBeforePercentage: '85.5',
      tensionAfterPercentage: '48.0',
      recommendation: 'Release 4m to reduce excessive tension',
      rootCauses: ['high_wind_loading', 'tidal_surge'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Operator performed release operation as recommended. Released 4.2m of line using hydraulic winch. Tension monitored continuously during adjustment.',
      environmentalConditions: {
        windSpeed: '28 knots',
        tideHeight: '3.1m',
        currentSpeed: '1.4 knots'
      },
      systemRecommendation: 'RELEASE: 4m',
      responseTime: '3.2 minutes',
      incidentClassification: 'Critical Tension Event - Resolved'
    },
    {
      id: 'audit_1699887134002',
      timestamp: '2025-11-13T17:18:12.000Z',
      action: 'ACKNOWLEDGED',
      lineId: 'L012',
      hook: 'H6-AFT-STBD',
      lineType: 'STERN',
      bollard: 'B-218',
      vesselId: 'V001',
      vesselName: 'MV IRON CHIEFTAIN',
      berth: 'Berth 3A',
      operator: 'James Chen',
      severity: 'RED',
      tension: 10.2,
      tensionPercentage: '89.0',
      recommendation: 'Release 5m to reduce excessive tension',
      rootCauses: ['cargo_loading_imbalance', 'high_wind_loading'],
      systemRecommendation: 'RELEASE: 5m',
      environmentalConditions: {
        windSpeed: '26 knots',
        tideHeight: '3.0m',
        currentSpeed: '1.3 knots'
      },
      incidentClassification: 'Critical Tension Event - Acknowledged'
    },
    {
      id: 'audit_1699886934003',
      timestamp: '2025-11-13T17:15:34.000Z',
      action: 'RESOLVED',
      lineId: 'L007',
      hook: 'H4-MID-PORT',
      lineType: 'SPRING',
      bollard: 'B-145',
      vesselId: 'V002',
      vesselName: 'BULK CARRIER FORTITUDE',
      berth: 'Berth 2B',
      operator: 'Marcus Rodriguez',
      acknowledgedBy: 'Emma Thompson',
      severity: 'YELLOW',
      tensionBefore: 7.8,
      tensionAfter: 5.5,
      tensionBeforePercentage: '68.1',
      tensionAfterPercentage: '48.0',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['draft_change_loading'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Operator performed controlled release of 2.1m. Monitored adjacent lines for load redistribution. No secondary adjustments required.',
      environmentalConditions: {
        windSpeed: '18 knots',
        tideHeight: '2.7m',
        currentSpeed: '0.9 knots'
      },
      systemRecommendation: 'RELEASE: 2m',
      responseTime: '4.7 minutes',
      incidentClassification: 'Elevated Tension Event - Resolved'
    },
    {
      id: 'audit_1699886734004',
      timestamp: '2025-11-13T17:12:14.000Z',
      action: 'RESOLVED',
      lineId: 'L015',
      hook: 'H8-AFT-PORT',
      lineType: 'STERN',
      bollard: 'B-223',
      vesselId: 'V003',
      vesselName: 'TANKER PERSEUS DAWN',
      berth: 'Berth 5C',
      operator: 'David O\'Connor',
      acknowledgedBy: 'Lisa Park',
      severity: 'RED',
      tensionBefore: 10.5,
      tensionAfter: 5.4,
      tensionBeforePercentage: '91.6',
      tensionAfterPercentage: '47.1',
      recommendation: 'Release 5m to reduce excessive tension',
      rootCauses: ['tidal_surge', 'current_variation', 'vessel_movement'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Emergency release protocol initiated. Released 5.3m using electric winch. Harbor master notified. Additional bow thruster engaged to assist stabilization.',
      environmentalConditions: {
        windSpeed: '32 knots',
        tideHeight: '3.4m',
        currentSpeed: '1.8 knots'
      },
      systemRecommendation: 'RELEASE: 5m',
      responseTime: '2.1 minutes',
      incidentClassification: 'Critical Tension Event - Emergency Response'
    },
    {
      id: 'audit_1699886534005',
      timestamp: '2025-11-13T17:08:54.000Z',
      action: 'ACKNOWLEDGED',
      lineId: 'L004',
      hook: 'H2-FWD-STBD',
      lineType: 'HEAD',
      bollard: 'B-106',
      vesselId: 'V002',
      vesselName: 'BULK CARRIER FORTITUDE',
      berth: 'Berth 2B',
      operator: 'Emma Thompson',
      severity: 'YELLOW',
      tension: 7.3,
      tensionPercentage: '63.7',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['wind_gusts', 'draft_change_loading'],
      systemRecommendation: 'RELEASE: 2m',
      environmentalConditions: {
        windSpeed: '22 knots',
        tideHeight: '2.8m',
        currentSpeed: '1.0 knots'
      },
      incidentClassification: 'Elevated Tension Event - Acknowledged'
    },
    {
      id: 'audit_1699886234006',
      timestamp: '2025-11-13T17:03:54.000Z',
      action: 'RESOLVED',
      lineId: 'L009',
      hook: 'H5-MID-STBD',
      lineType: 'BREAST',
      bollard: 'B-167',
      vesselId: 'V001',
      vesselName: 'MV IRON CHIEFTAIN',
      berth: 'Berth 3A',
      operator: 'Rachel Kim',
      acknowledgedBy: 'Michael Torres',
      severity: 'YELLOW',
      tensionBefore: 8.1,
      tensionAfter: 5.6,
      tensionBeforePercentage: '70.7',
      tensionAfterPercentage: '48.9',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['cargo_loading_imbalance'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Coordinated release with cargo operations supervisor. Released 2.3m over 8-minute period to match loading rate adjustment. All breast lines re-balanced.',
      environmentalConditions: {
        windSpeed: '15 knots',
        tideHeight: '2.5m',
        currentSpeed: '0.7 knots'
      },
      systemRecommendation: 'RELEASE: 2m',
      responseTime: '6.8 minutes',
      incidentClassification: 'Elevated Tension Event - Resolved'
    },
    {
      id: 'audit_1699885934007',
      timestamp: '2025-11-13T16:58:54.000Z',
      action: 'RESOLVED',
      lineId: 'L018',
      hook: 'H9-AFT-STBD',
      lineType: 'STERN',
      bollard: 'B-229',
      vesselId: 'V004',
      vesselName: 'CONTAINER SHIP MERIDIAN',
      berth: 'Berth 7D',
      operator: 'Thomas Anderson',
      acknowledgedBy: 'Patricia Wilson',
      severity: 'RED',
      tensionBefore: 9.4,
      tensionAfter: 5.3,
      tensionBeforePercentage: '82.0',
      tensionAfterPercentage: '46.2',
      recommendation: 'Release 4m to reduce excessive tension',
      rootCauses: ['high_wind_loading', 'current_variation'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Systematic release of 4.1m. Coordinated with adjacent berth operations. Wind monitoring system indicated favorable conditions for adjustment. Tugboat standing by as precaution.',
      environmentalConditions: {
        windSpeed: '29 knots',
        tideHeight: '3.2m',
        currentSpeed: '1.6 knots'
      },
      systemRecommendation: 'RELEASE: 4m',
      responseTime: '3.9 minutes',
      incidentClassification: 'Critical Tension Event - Resolved'
    },
    {
      id: 'audit_1699885634008',
      timestamp: '2025-11-13T16:53:54.000Z',
      action: 'ACKNOWLEDGED',
      lineId: 'L011',
      hook: 'H6-MID-PORT',
      lineType: 'SPRING',
      bollard: 'B-183',
      vesselId: 'V003',
      vesselName: 'TANKER PERSEUS DAWN',
      berth: 'Berth 5C',
      operator: 'Lisa Park',
      severity: 'YELLOW',
      tension: 7.6,
      tensionPercentage: '66.3',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['tidal_surge'],
      systemRecommendation: 'RELEASE: 2m',
      environmentalConditions: {
        windSpeed: '20 knots',
        tideHeight: '3.0m',
        currentSpeed: '1.2 knots'
      },
      incidentClassification: 'Elevated Tension Event - Acknowledged'
    },
    {
      id: 'audit_1699885334009',
      timestamp: '2025-11-13T16:48:54.000Z',
      action: 'RESOLVED',
      lineId: 'L003',
      hook: 'H1-FWD-STBD',
      lineType: 'HEAD',
      bollard: 'B-103',
      vesselId: 'V004',
      vesselName: 'CONTAINER SHIP MERIDIAN',
      berth: 'Berth 7D',
      operator: 'Kevin Zhang',
      acknowledgedBy: 'Amanda Stevens',
      severity: 'YELLOW',
      tensionBefore: 7.9,
      tensionAfter: 5.7,
      tensionBeforePercentage: '68.9',
      tensionAfterPercentage: '49.7',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['wind_gusts', 'container_loading'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Gradual release of 2.2m coordinated with crane operations. Container loading temporarily paused during adjustment. Post-adjustment inspection confirmed proper line condition.',
      environmentalConditions: {
        windSpeed: '24 knots',
        tideHeight: '2.9m',
        currentSpeed: '1.1 knots'
      },
      systemRecommendation: 'RELEASE: 2m',
      responseTime: '5.4 minutes',
      incidentClassification: 'Elevated Tension Event - Resolved'
    },
    {
      id: 'audit_1699885034010',
      timestamp: '2025-11-13T16:43:54.000Z',
      action: 'RESOLVED',
      lineId: 'L014',
      hook: 'H7-AFT-PORT',
      lineType: 'STERN',
      bollard: 'B-221',
      vesselId: 'V002',
      vesselName: 'BULK CARRIER FORTITUDE',
      berth: 'Berth 2B',
      operator: 'Sophie Martin',
      acknowledgedBy: 'Daniel Brooks',
      severity: 'RED',
      tensionBefore: 10.1,
      tensionAfter: 5.5,
      tensionBeforePercentage: '88.1',
      tensionAfterPercentage: '48.0',
      recommendation: 'Release 5m to reduce excessive tension',
      rootCauses: ['cargo_loading_imbalance', 'tidal_surge', 'draft_change_loading'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Critical release operation. Released 5.1m using automated tension control system. Bulk cargo loading operations suspended during adjustment. Full berth safety protocols activated. Marine pilot consulted.',
      environmentalConditions: {
        windSpeed: '27 knots',
        tideHeight: '3.3m',
        currentSpeed: '1.5 knots'
      },
      systemRecommendation: 'RELEASE: 5m',
      responseTime: '2.8 minutes',
      incidentClassification: 'Critical Tension Event - Emergency Protocol'
    },
    {
      id: 'audit_1699884734011',
      timestamp: '2025-11-13T16:38:54.000Z',
      action: 'ACKNOWLEDGED',
      lineId: 'L008',
      hook: 'H4-MID-STBD',
      lineType: 'SPRING',
      bollard: 'B-152',
      vesselId: 'V001',
      vesselName: 'MV IRON CHIEFTAIN',
      berth: 'Berth 3A',
      operator: 'Michael Torres',
      severity: 'YELLOW',
      tension: 7.4,
      tensionPercentage: '64.6',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['vessel_movement', 'wind_gusts'],
      systemRecommendation: 'RELEASE: 2m',
      environmentalConditions: {
        windSpeed: '21 knots',
        tideHeight: '2.8m',
        currentSpeed: '1.0 knots'
      },
      incidentClassification: 'Elevated Tension Event - Acknowledged'
    },
    {
      id: 'audit_1699884434012',
      timestamp: '2025-11-13T16:33:54.000Z',
      action: 'RESOLVED',
      lineId: 'L006',
      hook: 'H3-FWD-PORT',
      lineType: 'BREAST',
      bollard: 'B-134',
      vesselId: 'V003',
      vesselName: 'TANKER PERSEUS DAWN',
      berth: 'Berth 5C',
      operator: 'Christopher Lee',
      acknowledgedBy: 'Jennifer Hayes',
      severity: 'YELLOW',
      tensionBefore: 8.3,
      tensionAfter: 5.4,
      tensionBeforePercentage: '72.4',
      tensionAfterPercentage: '47.1',
      recommendation: 'Release 2m to prevent escalation',
      rootCauses: ['tidal_surge', 'current_variation'],
      outcome: 'Line stabilized to GREEN zone',
      actionTaken: 'Standard release procedure executed. Released 2.4m in controlled manner. Tanker cargo transfer operations continued under observation. No interruption to scheduled activities required.',
      environmentalConditions: {
        windSpeed: '19 knots',
        tideHeight: '3.1m',
        currentSpeed: '1.3 knots'
      },
      systemRecommendation: 'RELEASE: 2m',
      responseTime: '4.2 minutes',
      incidentClassification: 'Elevated Tension Event - Resolved'
    }
  ];

  // Filter audit data
  const filteredData = auditData.filter(entry => {
    const matchesSearch = 
      entry.vesselName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.hook.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.operator.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.lineType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.bollard.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = filterSeverity === 'ALL' || entry.severity === filterSeverity;
    const matchesAction = filterAction === 'ALL' || entry.action === filterAction;
    const matchesVessel = filterVessel === 'ALL' || entry.vesselName === filterVessel;

    return matchesSearch && matchesSeverity && matchesAction && matchesVessel;
  });

  const uniqueVessels = [...new Set(auditData.map(entry => entry.vesselName))];

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const exportToCSV = () => {
    const headers = [
      'Timestamp', 'Action', 'Classification', 'Vessel', 'Berth', 'Line ID', 'Hook', 
      'Line Type', 'Bollard', 'Severity', 'Operator', 'Acknowledged By', 'Resolved By',
      'Tension Before (t)', 'Tension After (t)', 'Tension Before (%)', 'Tension After (%)',
      'Recommendation', 'Action Taken', 'Response Time', 'Wind Speed', 'Tide Height', 
      'Current Speed', 'Root Causes', 'Outcome'
    ];

    const csvData = filteredData.map(entry => [
      formatTimestamp(entry.timestamp),
      entry.action,
      entry.incidentClassification,
      entry.vesselName,
      entry.berth,
      entry.lineId,
      entry.hook,
      entry.lineType,
      entry.bollard,
      entry.severity,
      entry.operator,
      entry.acknowledgedBy || 'N/A',
      entry.action === 'RESOLVED' ? entry.operator : 'N/A',
      entry.tensionBefore || entry.tension || 'N/A',
      entry.tensionAfter || 'N/A',
      entry.tensionBeforePercentage || entry.tensionPercentage || 'N/A',
      entry.tensionAfterPercentage || 'N/A',
      entry.recommendation,
      entry.actionTaken || 'Pending',
      entry.responseTime || 'N/A',
      entry.environmentalConditions?.windSpeed || 'N/A',
      entry.environmentalConditions?.tideHeight || 'N/A',
      entry.environmentalConditions?.currentSpeed || 'N/A',
      entry.rootCauses?.join('; ') || 'N/A',
      entry.outcome || 'Pending'
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mooring_safety_audit_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'RED': return 'bg-red-500';
      case 'YELLOW': return 'bg-yellow-500';
      case 'GREEN': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getActionIcon = (action) => {
    switch(action) {
      case 'RESOLVED': return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'ACKNOWLEDGED': return <AlertTriangle className="w-5 h-5 text-blue-400" />;
      default: return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const stats = {
    total: auditData.length,
    resolved: auditData.filter(e => e.action === 'RESOLVED').length,
    acknowledged: auditData.filter(e => e.action === 'ACKNOWLEDGED').length,
    critical: auditData.filter(e => e.severity === 'RED').length,
    elevated: auditData.filter(e => e.severity === 'YELLOW').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 mb-6 border border-white/20">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
              <div className="flex items-center gap-3">
                <img src="/Tuna.png" className="w-16 h-16 object-contain" />
                <div>
                  <h1 className="text-3xl font-bold flex items-center gap-3">
                    <FileText className="w-8 h-8 text-emerald-400" />
                    Safety Audit Trail
                  </h1>
                  <p className="text-lg text-white/80">Comprehensive Mooring Operations Log & Compliance Records</p>
                </div>
              </div>
            </div>
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg"
            >
              <Download className="w-5 h-5" />
              Export Report
            </button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-5 gap-4 mt-6">
            <div className="bg-slate-800/50 rounded-lg p-4 border border-white/10">
              <div className="text-white/70 text-sm mb-1">Total Events</div>
              <div className="text-3xl font-bold text-white">{stats.total}</div>
            </div>
            <div className="bg-green-500/20 rounded-lg p-4 border border-green-500/30">
              <div className="text-green-200 text-sm mb-1">Resolved</div>
              <div className="text-3xl font-bold text-green-300">{stats.resolved}</div>
            </div>
            <div className="bg-blue-500/20 rounded-lg p-4 border border-blue-500/30">
              <div className="text-blue-200 text-sm mb-1">Acknowledged</div>
              <div className="text-3xl font-bold text-blue-300">{stats.acknowledged}</div>
            </div>
            <div className="bg-red-500/20 rounded-lg p-4 border border-red-500/30">
              <div className="text-red-200 text-sm mb-1">Critical Events</div>
              <div className="text-3xl font-bold text-red-300">{stats.critical}</div>
            </div>
            <div className="bg-yellow-500/20 rounded-lg p-4 border border-yellow-500/30">
              <div className="text-yellow-200 text-sm mb-1">Elevated Events</div>
              <div className="text-3xl font-bold text-yellow-300">{stats.elevated}</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/10 backdrop-blur-xl rounded-xl p-6 mb-6 border border-white/20">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-emerald-400" />
            <h2 className="text-xl font-bold">Filters & Search</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-white/70 text-sm mb-2 block">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Vessel, Hook, Operator..."
                  className="w-full bg-slate-700 text-white pl-10 p-3 rounded border border-blue-500/30 focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
            <div>
              <label className="text-white/70 text-sm mb-2 block">Vessel</label>
              <select
                value={filterVessel}
                onChange={(e) => setFilterVessel(e.target.value)}
                className="w-full bg-slate-700 text-white p-3 rounded border border-blue-500/30 focus:outline-none focus:border-blue-400"
              >
                <option value="ALL">All Vessels</option>
                {uniqueVessels.map(vessel => (
                  <option key={vessel} value={vessel}>{vessel}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-white/70 text-sm mb-2 block">Severity</label>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="w-full bg-slate-700 text-white p-3 rounded border border-blue-500/30 focus:outline-none focus:border-blue-400"
              >
                <option value="ALL">All Severity Levels</option>
                <option value="RED">Critical (RED)</option>
                <option value="YELLOW">Elevated (YELLOW)</option>
                <option value="GREEN">Optimal (GREEN)</option>
              </select>
            </div>
            <div>
              <label className="text-white/70 text-sm mb-2 block">Action Status</label>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="w-full bg-slate-700 text-white p-3 rounded border border-blue-500/30 focus:outline-none focus:border-blue-400"
              >
                <option value="ALL">All Actions</option>
                <option value="RESOLVED">Resolved</option>
                <option value="ACKNOWLEDGED">Acknowledged</option>
              </select>
            </div>
          </div>
        </div>

        {/* Audit Trail Entries */}
        <div className="space-y-4">
          {filteredData.length === 0 ? (
            <div className="bg-white/10 backdrop-blur-xl rounded-xl p-12 border border-white/20 text-center">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl text-gray-300">No audit entries match your filters</p>
            </div>
          ) : (
            filteredData.map(entry => (
              <div 
                key={entry.id} 
                className={`bg-white/10 backdrop-blur-xl rounded-xl p-6 border-l-4 ${
                  entry.action === 'RESOLVED' ? 'border-green-500' : 'border-blue-500'
                } border-t border-r border-b border-white/20 hover:bg-white/15 transition-all`}
              >
                {/* Header Row */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {getActionIcon(entry.action)}
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-bold text-white">{entry.action}</h3>
                        <span className={`px-3 py-1 rounded text-xs font-bold ${getSeverityColor(entry.severity)} text-white`}>
                          {entry.severity}
                        </span>
                        <span className="px-3 py-1 rounded text-xs font-bold bg-slate-700 text-white">
                          {entry.incidentClassification}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-sm text-white/70">
                        <Clock className="w-4 h-4" />
                        <span>{formatTimestamp(entry.timestamp)}</span>
                        {entry.responseTime && (
                          <>
                            <span className="mx-2">•</span>
                            <TrendingUp className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-400">Response Time: {entry.responseTime}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-white/50">Audit ID</div>
                    <div className="text-sm font-mono text-white/70">{entry.id}</div>
                  </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Vessel & Line Information */}
                  <div className="bg-slate-800/40 rounded-lg p-4 border border-white/10">
                    <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                      <Ship className="w-4 h-4" />
                      VESSEL & LINE DETAILS
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/70">Vessel:</span>
                        <span className="text-white font-semibold">{entry.vesselName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Vessel ID:</span>
                        <span className="text-white font-mono">{entry.vesselId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Berth:</span>
                        <span className="text-white font-semibold">{entry.berth}</span>
                      </div>
                      <div className="h-px bg-white/10 my-2"></div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Hook ID:</span>
                        <span className="text-white font-semibold">{entry.hook}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Line ID:</span>
                        <span className="text-white font-mono">{entry.lineId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Line Type:</span>
                        <span className="text-white font-semibold">{entry.lineType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Bollard:</span>
                        <span className="text-white font-semibold">{entry.bollard}</span>
                      </div>
                    </div>
                  </div>

                  {/* Tension & Technical Data */}
                  <div className="bg-slate-800/40 rounded-lg p-4 border border-white/10">
                    <h4 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2">
                      <Anchor className="w-4 h-4" />
                      TENSION & TECHNICAL DATA
                    </h4>
                    <div className="space-y-2 text-sm">
                      {entry.action === 'RESOLVED' ? (
                        <>
                          <div className="bg-red-500/20 rounded p-2 border border-red-500/30">
                            <div className="flex justify-between mb-1">
                              <span className="text-red-200">Before:</span>
                              <span className="text-red-300 font-bold">{entry.tensionBefore}t ({entry.tensionBeforePercentage}%)</span>
                            </div>
                          </div>
                          <div className="bg-green-500/20 rounded p-2 border border-green-500/30">
                            <div className="flex justify-between mb-1">
                              <span className="text-green-200">After:</span>
                              <span className="text-green-300 font-bold">{entry.tensionAfter}t ({entry.tensionAfterPercentage}%)</span>
                            </div>
                          </div>
                          <div className="flex justify-between text-emerald-400 font-semibold">
                            <span>Reduction:</span>
                            <span>{(entry.tensionBefore - entry.tensionAfter).toFixed(1)}t ({(parseFloat(entry.tensionBeforePercentage) - parseFloat(entry.tensionAfterPercentage)).toFixed(1)}%)</span>
                          </div>
                        </>
                      ) : (
                        <div className="bg-yellow-500/20 rounded p-2 border border-yellow-500/30">
                          <div className="flex justify-between">
                            <span className="text-yellow-200">Current:</span>
                            <span className="text-yellow-300 font-bold">{entry.tension}t ({entry.tensionPercentage}%)</span>
                          </div>
                        </div>
                      )}
                      <div className="h-px bg-white/10 my-2"></div>
                      <div>
                        <span className="text-white/70 block mb-1">System Recommendation:</span>
                        <div className="text-white bg-blue-500/20 rounded p-2 font-semibold text-xs">
                          {entry.systemRecommendation}
                        </div>
                      </div>
                      <div>
                        <span className="text-white/70 block mb-1">Recommendation Detail:</span>
                        <div className="text-white/90 text-xs leading-relaxed">
                          {entry.recommendation}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Personnel & Environmental */}
                  <div className="bg-slate-800/40 rounded-lg p-4 border border-white/10">
                    <h4 className="text-sm font-bold text-purple-400 mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      PERSONNEL & ENVIRONMENT
                    </h4>
                    <div className="space-y-2 text-sm">
                      {entry.acknowledgedBy && (
                        <div className="bg-blue-500/20 rounded p-2 border border-blue-500/30">
                          <div className="text-blue-200 text-xs mb-1">Acknowledged By:</div>
                          <div className="text-white font-semibold">{entry.acknowledgedBy}</div>
                        </div>
                      )}
                      {entry.action === 'RESOLVED' && (
                        <div className="bg-green-500/20 rounded p-2 border border-green-500/30">
                          <div className="text-green-200 text-xs mb-1">Resolved By:</div>
                          <div className="text-white font-semibold">{entry.operator}</div>
                        </div>
                      )}
                      {entry.action === 'ACKNOWLEDGED' && (
                        <div className="bg-purple-500/20 rounded p-2 border border-purple-500/30">
                          <div className="text-purple-200 text-xs mb-1">Acknowledged By:</div>
                          <div className="text-white font-semibold">{entry.operator}</div>
                        </div>
                      )}
                      <div className="h-px bg-white/10 my-2"></div>
                      <div className="text-xs">
                        <div className="text-white/70 mb-2 font-semibold">Environmental Conditions:</div>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span className="text-white/60">Wind Speed:</span>
                            <span className="text-orange-300">{entry.environmentalConditions?.windSpeed}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/60">Tide Height:</span>
                            <span className="text-blue-300">{entry.environmentalConditions?.tideHeight}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/60">Current Speed:</span>
                            <span className="text-cyan-300">{entry.environmentalConditions?.currentSpeed}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Root Causes */}
                {entry.rootCauses && entry.rootCauses.length > 0 && (
                  <div className="mt-4 bg-orange-500/10 rounded-lg p-4 border border-orange-500/30">
                    <h4 className="text-sm font-bold text-orange-400 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      ROOT CAUSE ANALYSIS
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {entry.rootCauses.map((cause, idx) => (
                        <span key={idx} className="px-3 py-1 bg-orange-500/20 text-orange-200 rounded-full text-xs font-semibold border border-orange-500/30">
                          {cause.replace(/_/g, ' ').toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Taken & Outcome */}
                {entry.actionTaken && (
                  <div className="mt-4 bg-slate-800/40 rounded-lg p-4 border border-white/10">
                    <h4 className="text-sm font-bold text-emerald-400 mb-2">ACTION TAKEN & OPERATIONAL NOTES</h4>
                    <p className="text-sm text-white/90 leading-relaxed">{entry.actionTaken}</p>
                    {entry.outcome && (
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <h4 className="text-sm font-bold text-green-400 mb-1">OUTCOME</h4>
                        <p className="text-sm text-green-300">{entry.outcome}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-8 bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-white/10">
          <p className="text-sm text-white/60 text-center">
            This audit trail is maintained for safety compliance, insurance documentation, and operational analysis purposes. 
            All timestamps are in local port time (AWST). Records are automatically archived after 7 years as per maritime regulations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SafetyAuditTrail;
