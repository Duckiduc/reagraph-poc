import { useRef, useState, useCallback } from 'react'
import './App.css'
import { GraphCanvas, useSelection } from 'reagraph';

function App() {
  const graphRef = useRef(null);
  
  // Define nodes with clustering data including tags and impact geos
  const [nodes, setNodes] = useState([]);

  // Define edges with multiple connections
  const complexEdges = [
    // IP to Email connections
    { source: 'n-6', target: 'n-1', id: 'n-6-n-1', label: 'connects' },
  ];

  // Add node functionality
  const addNode = useCallback(() => {
    const next = nodes.length + 2;
    const geos = ['GLOBAL', 'EMED', 'EWEST', 'APAC', 'NAM', 'LATAM'];
    const tags = ['revenue', 'productivity'];
    const types = ['Backbone', 'Internal', 'Customer'];
    const typeColors = { Backbone: '#075985', Internal: '#c2410c', Customer: '#166534' };
    const selectedType = types[next % types.length];
    
    setNodes(prev => [...prev, {
      id: `${next}`,
      label: `Node ${next}`,
      fill: typeColors[selectedType],
      data: {
        type: selectedType,
        tag: tags[next % 2],
        impactOn: geos[next % geos.length],
        segment: next % 2 === 0 ? 'A' : undefined
      }
    }]);
  }, [nodes]);

  // Initialize edges state before useSelection hook
  const [edges, setEdges] = useState(complexEdges);
  const [selectedNodeData, setSelectedNodeData] = useState(null);

  // Custom node click handler to show data panel
  const handleNodeClick = useCallback((node) => {
    setSelectedNodeData(node);
  }, []);

  const {
    selections,
    actives,
    onNodeClick,
    onCanvasClick
  } = useSelection({
    ref: graphRef,
    nodes: nodes,
    edges: edges,
    pathSelectionType: 'all'
  });

  // Combined node click handler
  const combinedNodeClick = useCallback((node) => {
    handleNodeClick(node);
    onNodeClick(node);
  }, [handleNodeClick, onNodeClick]);

  // State for form inputs
  const [showNodeForm, setShowNodeForm] = useState(false);
  const [showEdgeForm, setShowEdgeForm] = useState(false);
  const [nodeForm, setNodeForm] = useState({
    label: '',
    type: 'Backbone',
    segment: '',
    tag: 'Productivity',
    impactOn: 'GLOBAL'
  });
  const [edgeForm, setEdgeForm] = useState({
    source: '',
    target: '',
    label: ''
  });

  // Add node from form
  const addNodeFromForm = useCallback((e) => {
    e.preventDefault();
    if (!nodeForm.label.trim()) return;
    
    // Node type colors
    const typeColors = {
      Backbone: '#075985',  // Blue - Infrastructure/foundational
      Internal: '#c2410c',  // Red - Internal tools/processes
      Customer: '#166534'   // Green - Customer-facing elements
    };
    
    const newId = `n-${Date.now()}`;
    const newNode = {
      id: newId,
      label: nodeForm.label,
      fill: typeColors[nodeForm.type],
      data: {
        type: nodeForm.type,
        tag: nodeForm.tag,
        impactOn: nodeForm.impactOn,
        ...(nodeForm.segment && { segment: nodeForm.segment })
      }
    };
    
    setNodes(prev => [...prev, newNode]);
    setNodeForm({ label: '', type: 'Backbone', segment: '', tag: 'Productivity', impactOn: 'GLOBAL' });
    setShowNodeForm(false);
  }, [nodeForm]);

  // Add edge from form
  const addEdgeFromForm = useCallback((e) => {
    e.preventDefault();
    if (!edgeForm.source || !edgeForm.target || !edgeForm.label.trim()) return;
    
    const newEdge = {
      id: `${edgeForm.source}-${edgeForm.target}-${Date.now()}`,
      source: edgeForm.source,
      target: edgeForm.target,
      label: edgeForm.label
    };
    
    setEdges(prev => [...prev, newEdge]);
    setEdgeForm({ source: '', target: '', label: '' });
    setShowEdgeForm(false);
  }, [edgeForm]);

  return (
    <>
      <GraphCanvas 
        ref={graphRef} 
        nodes={nodes} 
        edges={edges} 
        selections={selections} 
        actives={actives} 
        onCanvasClick={onCanvasClick} 
        onNodeClick={combinedNodeClick}
        draggable
        clusterAttribute="type"
        constrainDragging={false}
      />
      
      {/* Control Panel */}
      <div style={{
        zIndex: 9,
        position: 'absolute',
        top: 15,
        right: 15,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        <button type="button" onClick={addNode}>
          Add Random Node
        </button>
        <button type="button" onClick={() => setShowNodeForm(!showNodeForm)}>
          {showNodeForm ? 'Cancel' : 'Create Node'}
        </button>
        <button type="button" onClick={() => setShowEdgeForm(!showEdgeForm)}>
          {showEdgeForm ? 'Cancel' : 'Create Edge'}
        </button>
      </div>

      {/* Node Creation Form */}
      {showNodeForm && (
        <div style={{
          zIndex: 10,
          position: 'absolute',
          top: 15,
          left: 15,
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          minWidth: '300px'
        }}>
          <h3 style={{ margin: '0 0 15px 0' }}>Create New Node</h3>
          <form onSubmit={addNodeFromForm}>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Label:</label>
              <input
                type="text"
                value={nodeForm.label}
                onChange={(e) => setNodeForm({...nodeForm, label: e.target.value})}
                placeholder="Enter node label"
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                required
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Type:</label>
              <select
                value={nodeForm.type}
                onChange={(e) => setNodeForm({...nodeForm, type: e.target.value})}
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="Backbone">Backbone</option>
                <option value="Internal">Internal</option>
                <option value="Customer">Customer</option>
              </select>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Tag:</label>
              <select
                value={nodeForm.tag}
                onChange={(e) => setNodeForm({...nodeForm, tag: e.target.value})}
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="Revenue">Revenue</option>
                <option value="Productivity">Productivity</option>
              </select>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Impact On:</label>
              <select
                value={nodeForm.impactOn}
                onChange={(e) => setNodeForm({...nodeForm, impactOn: e.target.value})}
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="GLOBAL">Global</option>
                <option value="EMED">EMED</option>
                <option value="EWEST">East West</option>
                <option value="APAC">APAC</option>
                <option value="NAM">North America</option>
                <option value="LATAM">Latin America</option>
              </select>
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Segment (optional):</label>
              <input
                type="text"
                value={nodeForm.segment}
                onChange={(e) => setNodeForm({...nodeForm, segment: e.target.value})}
                placeholder="e.g., A, B, C"
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={{ flex: 1, padding: '8px', backgroundColor: '#007acc', color: 'white', border: 'none', borderRadius: '4px' }}>
                Create Node
              </button>
              <button type="button" onClick={() => setShowNodeForm(false)} style={{ flex: 1, padding: '8px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edge Creation Form */}
      {showEdgeForm && (
        <div style={{
          zIndex: 10,
          position: 'absolute',
          top: 15,
          left: 15,
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          minWidth: '300px'
        }}>
          <h3 style={{ margin: '0 0 15px 0' }}>Create New Edge</h3>
          <form onSubmit={addEdgeFromForm}>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Source Node:</label>
              <select
                value={edgeForm.source}
                onChange={(e) => setEdgeForm({...edgeForm, source: e.target.value})}
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                required
              >
                <option value="">Select source node</option>
                {nodes.map(node => (
                  <option key={node.id} value={node.id}>{node.label} ({node.id})</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Target Node:</label>
              <select
                value={edgeForm.target}
                onChange={(e) => setEdgeForm({...edgeForm, target: e.target.value})}
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                required
              >
                <option value="">Select target node</option>
                {nodes.map(node => (
                  <option key={node.id} value={node.id}>{node.label} ({node.id})</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px' }}>Relationship Label:</label>
              <input
                type="text"
                value={edgeForm.label}
                onChange={(e) => setEdgeForm({...edgeForm, label: e.target.value})}
                placeholder="e.g., connects, links, references"
                style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={{ flex: 1, padding: '8px', backgroundColor: '#007acc', color: 'white', border: 'none', borderRadius: '4px' }}>
                Create Edge
              </button>
              <button type="button" onClick={() => setShowEdgeForm(false)} style={{ flex: 1, padding: '8px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Node Data Panel */}
      {selectedNodeData && (
        <div style={{
          zIndex: 10,
          position: 'absolute',
          top: 15,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          minWidth: '350px',
          maxWidth: '500px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h3 style={{ margin: 0 }}>Node Information</h3>
            <button 
              onClick={() => setSelectedNodeData(null)}
              style={{ 
                background: '#666', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px', 
                padding: '5px 10px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <strong>Basic Info:</strong>
              <div style={{ marginTop: '5px', fontSize: '14px' }}>
                <div><strong>ID:</strong> {selectedNodeData.id}</div>
                <div><strong>Label:</strong> {selectedNodeData.label}</div>
                <div><strong>Type:</strong> {selectedNodeData.data?.type}</div>
                {selectedNodeData.data?.segment && (
                  <div><strong>Segment:</strong> {selectedNodeData.data.segment}</div>
                )}
              </div>
            </div>
            
            <div>
              <strong>Business Impact:</strong>
              <div style={{ marginTop: '5px', fontSize: '14px' }}>
                <div>
                  <strong>Tag:</strong> 
                  <span style={{ 
                    marginLeft: '5px',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    backgroundColor: selectedNodeData.data?.tag === 'Revenue' ? '#dcfce7' : '#dbeafe',
                    color: selectedNodeData.data?.tag === 'Revenue' ? '#166534' : '#1e40af'
                  }}>
                    {selectedNodeData.data?.tag}
                  </span>
                </div>
                <div style={{ marginTop: '5px' }}>
                  <strong>Impact On:</strong> 
                  <span style={{
                    marginLeft: '5px',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    fontSize: '12px',
                    backgroundColor: '#f3e8ff',
                    color: '#7c3aed'
                  }}>
                    {selectedNodeData.data?.impactOn}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #e5e5e5' }}>
            <strong>Visual Properties:</strong>
            <div style={{ marginTop: '5px', fontSize: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <strong>Color:</strong>
                <div style={{
                  marginLeft: '8px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: selectedNodeData.fill,
                  border: '1px solid #ccc'
                }}></div>
                <span style={{ marginLeft: '8px', fontSize: '12px', color: '#666' }}>
                  {selectedNodeData.fill}
                </span>
              </div>
            </div>
          </div>

          {/* Connection Info */}
          <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #e5e5e5' }}>
            <strong>Connections:</strong>
            <div style={{ marginTop: '5px', fontSize: '14px' }}>
              {(() => {
                const nodeConnections = edges.filter(edge => 
                  edge.source === selectedNodeData.id || edge.target === selectedNodeData.id
                );
                return nodeConnections.length > 0 ? (
                  <div>
                    <div><strong>Connected to {nodeConnections.length} node(s):</strong></div>
                    {nodeConnections.slice(0, 3).map(edge => (
                      <div key={edge.id} style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                        • {edge.source === selectedNodeData.id ? `→ ${edge.target}` : `← ${edge.source}`} 
                        ({edge.label})
                      </div>
                    ))}
                    {nodeConnections.length > 3 && (
                      <div style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                        ... and {nodeConnections.length - 3} more
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ color: '#666', fontStyle: 'italic' }}>No connections</div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default App
