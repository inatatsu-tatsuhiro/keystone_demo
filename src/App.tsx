import * as React from 'react'
import './App.css'

// window.catapult type declaration
declare global {
  interface Window {
    catapult?: {
      requestSign: (message: string) => Promise<string>
      activeAccount: {
        name: string
        address: string
        networkType: number
        publicKey: string
      } | null
    }
  }
}

interface AccountInfo {
  name: string
  address: string
  networkType: number
  publicKey: string
}

function App() {
  const [signedTransaction, setSignedTransaction] = React.useState<string>('')
  const [announceStatus, setAnnounceStatus] = React.useState<string>('')
  const [accountInfo, setAccountInfo] = React.useState<AccountInfo | null>(null)
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [lastSignedIndex, setLastSignedIndex] = React.useState<number | null>(null)

  const transactions = [
    {
      name: 'TransferTransaction',
      hex: 'DD0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000019854410A00000000000000A4B6DA1E14000000988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C9070D00030000000000A8ABA841C3EA7E280A00000000000000FB5B86B6C76E1A420A00000000000000CE8BA0672E21C07200E1F50500000000005472616E7366657254657374'
    },
    {
      name: 'TransferTransaction 2',
      hex: 'B50000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000019854411400000000000000B30B532014000000988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C9070500010000000000CE8BA0672E21C072A0860100000000000074657374'
    },
    {
      name: 'Mosaics Aggregate',
      hex: '1002000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002984141409C000000000000B9FED81C1400000081FD2C4A52AE0DC17B58D240D4A2B1B07015710E729DAE0E78EFD63D000F56F26801000000000000410000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984D42A2EE684E03D008700000000000000000010000000000000046000000000000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00000000001984D41A2EE684E03D0087000000000000000009D4384300A000000790000000000000000000000000000000000000000000000000000000000000000000000000000000000000001985441988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C9071900010000000000A2EE684E03D008706400000000000000005472616E736665725472616E73616374696F6E207465737400000000000000580000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984D43988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C907A2EE684E03D008700A00000000000000'
    },
    {
      name: 'Mosaics Aggregate 2',
      hex: '90010000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002984142409C000000000000F719842014000000F5B6319BD1053409E57E52765876D47B64B627ABC8DD1D208F87B92350824151E80000000000000046000000000000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00000000001984D417FE2AECF34F3F66900000000000000003DDF56A906040000410000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984D427FE2AECF34F3F66910270000000000000100000000000000580000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984D43988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C9077FE2AECF34F3F6690A00000000000000'
    },
    {
      name: 'Key Link',
      hex: 'C8020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002984141201601000000000020D0E720140000007AA0EE589B332D5F8934957583A766DB0163A041D76B701594EBFAFF7F32DE132002000000000000510000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984C429703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA001000000000000005900000000000000000000000000000000000000000000000000000000000000000000000000000000000000019843419703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA0000000000000000001000000000000005100000000000000000000000000000000000000000000000000000000000000000000000000000000000000019843429703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00100000000000000510000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984C419703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00000000000000000510000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984C429703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA000000000000000005900000000000000000000000000000000000000000000000000000000000000000000000000000000000000019843419703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA000000000000000000000000000000000'
    },
    {
      name: 'NameSpace',
      hex: '90010000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002984141409C000000000000EE7D5F221400000046016A1B14ECB7C8CDC88F81A31DC9B7B42A44DDBF003D763F8C82D82E90E158E800000000000000420000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984E416400000000000000791C5D7C9ADC56940000000000000000510000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984E425634129078563412985FC49CA6194771080F5949563C68365E2DD5D4CA192D4E0100000000000000410000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984E435634129078563412FB5B86B6C76E1A420000000000000000'
    },
    {
      name: 'Lock',
      hex: '28020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002984141A0D7000000000000CCE0662214000000F38F70EC0FFEDB6DCEF3EF091A979BE42385BE4F07873679432B5BAACA24BA0C8001000000000000680000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984841CE8BA0672E21C0728096980000000000E001000000000000778E0DD542F86FD2FFDE098473333DDFC5D96BF0F6F3A5C7DC2771E3419FFD4D810000000000000000000000000000000000000000000000000000000000000000000000000000000000000001985241988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C907778E0DD542F86FD2FFDE098473333DDFC5D96BF0F6F3A5C7DC2771E3419FFD4D712FA0E15AE643720A00000000000000E00100000000000000000000000000008B0000000000000000000000000000000000000000000000000000000000000000000000000000000000000001985242988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C907778E0DD542F86FD2FFDE098473333DDFC5D96BF0F6F3A5C7DC2771E3419FFD4D20000012345678901234567890123456789012345678901234567890123456789012340000000000'
    },
    {
      name: 'Metadata',
      hex: '90010000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002984141409C000000000000EE7D5F221400000046016A1B14ECB7C8CDC88F81A31DC9B7B42A44DDBF003D763F8C82D82E90E158E800000000000000420000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984E416400000000000000791C5D7C9ADC56940000000000000000510000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984E425634129078563412985FC49CA6194771080F5949563C68365E2DD5D4CA192D4E0100000000000000410000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984E435634129078563412FB5B86B6C76E1A420000000000000000'
    },
    {
      name: 'Restriction',
      hex: 'D00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000019850414051000000000000C05478221400000001C0020100000000988C7E139331673C6B4396D9D4303CCEE784C2BDD6E4FE299897A5811DD576A24031DEC3F380178ADF99DF2CB144A5FA9897A5811DD576A24031DEC3F380178ADF99DF2CB144A5FA'
    },
    {
      name: 'MosaicDefinition',
      hex: '9600000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00000000001984D41983A0000000000005F3E6B22140000004098AFE13110127E00000000000000008412783F0300'
    },
    {
      name: 'MosaicSupplyChange',
      hex: '9100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00000000001984D42A43800000000000055086E2214000000FB5B86B6C76E1A42640000000000000000'
    },
    {
      name: 'MosaicSupplyRevocation',
      hex: 'A800000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA00000000001984D43A041000000000000F42F6F2214000000988344584F35FAA97F0A36297F66B6FD74963FEAC2B6C907FB5B86B6C76E1A427B00000000000000'
    },
    {
      name: 'AccountKeyLink',
      hex: 'A1000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984C41E43E00000000000049407022140000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA001'
    },
    {
      name: 'NodeKeyLink',
      hex: 'A1000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001984C42E43E0000000000000EA87122140000009703DAE047A9162CD768130F85DEACA8A50B984BB64BCDE7DB9B781825953BA001'
    },
    {
      name: 'MultisigAccountModification',
      hex: 'E8000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001985541A05A0000000000008AF8742214000000010103010000000098AFB0E41B5CFAD76370E23E5C86B1FF67570EB4BB2E81309897A5811DD576A24031DEC3F380178ADF99DF2CB144A5FA988C7E139331673C6B4396D9D4303CCEE784C2BDD6E4FE299897A5811DD576A24031DEC3F380178ADF99DF2CB144A5FA'
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    },
    {
      name: '',
      hex: ''
    }
  ]

  React.useEffect(() => {
    // 初回レンダリング時にアカウント情報を取得
    // window.catapultが利用可能になったらすぐに取得
    const checkAndFetch = () => {
      if (window.catapult && window.catapult.activeAccount) {
        setAccountInfo(window.catapult.activeAccount)
      } else {
        // まだ利用できない場合は少し待って再試行
        setTimeout(checkAndFetch, 50)
      }
    }
    checkAndFetch()
  }, [])

  // window.catapult署名機能
  const signWithCatapult = async (hexToSign: string, transactionIndex: number) => {
    if (!window.catapult) {
      alert('window.catapult is not available. Please run this in the mobile app.')
      return
    }
    
    if (!hexToSign) {
      alert('No transaction HEX available to sign.')
      return
    }

    setIsProcessing(true)
    setLastSignedIndex(transactionIndex)
    try {
      setAnnounceStatus('🔏 Requesting signature...')
      const signature = await window.catapult.requestSign(hexToSign)
      setSignedTransaction(signature)
      setAnnounceStatus('✅ Signed successfully!')

      // 署名完了後、実際にアナウンス処理を実行
      setAnnounceStatus('📡 Broadcasting to network...')
      
      // Symbol SDKを使用してアナウンス
      try {
        // TESTNETのノードエンドポイント
        const nodeUrl = 'https://sym-test-03.opening-line.jp:3001'
        
        const response = await fetch(`${nodeUrl}/transactions`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ payload: signature })
        })
        
        if (response.ok) {
          setAnnounceStatus('🎉 Transaction announced successfully!')
        } else {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
      } catch (announceError) {
        console.error('Announce error:', announceError)
        setAnnounceStatus(`❌ Announce failed: ${announceError instanceof Error ? announceError.message : 'Unknown error'}`)
      }
      
    } catch (error) {
      console.error('Signing error:', error)
      setAnnounceStatus(`❌ Signing failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsProcessing(false)
    }
  }

  // アカウント情報を取得
  const fetchAccountInfo = () => {
    if (!window.catapult) {
      alert('window.catapult is not available. Please run this in the mobile app.')
      return
    }

    if (window.catapult.activeAccount) {
      setAccountInfo(window.catapult.activeAccount)
    } else {
      alert('No active account found.')
    }
  }

  return (
    <div style={{
      width: '100%',
      maxWidth: '400px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      margin: '0 auto',
      padding: '0 0.5rem'
    }}>
      <h1 style={{ 
        textAlign: 'center',
        fontSize: 'clamp(1.4rem, 4vw, 1.8rem)',
        marginBottom: '1.5rem',
        color: '#1f2937',
        fontWeight: '600',
        margin: '1rem 0'
      }}>
        Transaction Signer
      </h1>
      
      {/* アカウント情報表示エリア */}
      <div style={{
        background: '#f9fafb',
        padding: '1rem',
        borderRadius: '8px',
        marginBottom: '1rem',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: accountInfo ? '0.75rem' : '0'
        }}>
          <h3 style={{ 
            fontSize: '0.9rem',
            margin: 0,
            color: '#374151',
            fontWeight: '500'
          }}>
            Account
          </h3>
          <button
            onClick={fetchAccountInfo}
            style={{
              padding: '0.5rem 0.75rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.8rem',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            Fetch
          </button>
        </div>
        
        {accountInfo ? (
          <div style={{ fontSize: '0.8rem' }}>
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ color: '#6b7280', fontWeight: '500' }}>Name: </span>
              <span style={{ fontWeight: '600' }}>{accountInfo.name}</span>
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <span style={{ color: '#6b7280', fontWeight: '500' }}>Address: </span>
              <span style={{ 
                fontFamily: 'monospace',
                fontSize: '0.75rem',
                wordBreak: 'break-all'
              }}>
                {accountInfo.address.substring(0, 20)}...
              </span>
            </div>
            <div>
              <span style={{ color: '#6b7280', fontWeight: '500' }}>Network: </span>
              <span style={{
                color: accountInfo.networkType === 152 ? '#059669' : '#dc2626',
                fontWeight: '500'
              }}>
                {accountInfo.networkType === 152 ? 'Testnet' : 'Unknown'}
              </span>
            </div>
          </div>
        ) : (
          <div style={{ 
            color: '#6b7280',
            fontSize: '0.8rem'
          }}>
            Click "Fetch" to load account info
          </div>
        )}
      </div>
      

      <div style={{
        marginBottom: '1rem'
      }}>
        <h3 style={{
          fontSize: '1rem',
          color: '#374151',
          fontWeight: '500',
          marginBottom: '0.75rem',
          marginTop: '0'
        }}>
          Transactions
        </h3>
        <div style={{
          display: 'grid',
          gap: '0.5rem'
        }}>
          {
            transactions.filter(t => t.name).map((transaction, index) => {
              const isCurrentlyProcessing = isProcessing && lastSignedIndex === index
              const colors = [
                ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'],
                ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'],
                ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'],
                ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'], ['#6b7280', '#4b5563'],
                ['#6b7280', '#4b5563']
              ]
              const [startColor] = colors[index % 13]
              
              return (
                <div key={transaction.name} style={{
                  background: isCurrentlyProcessing ? '#f3f4f6' : '#ffffff',
                  borderRadius: '8px',
                  border: isCurrentlyProcessing 
                    ? `1px solid ${startColor}`
                    : '1px solid #e5e7eb',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{
                    padding: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}>
                    <span style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '4px',
                      background: startColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      flexShrink: 0
                    }}>
                      {index + 1}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '0.9rem',
                        fontWeight: '500',
                        color: '#1f2937'
                      }}>
                        {transaction.name}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => signWithCatapult(transaction.hex, index)}
                      disabled={isProcessing}
                      style={{
                        padding: '0.5rem 1rem',
                        background: isProcessing && lastSignedIndex === index
                          ? '#fbbf24'
                          : isProcessing
                          ? '#e5e7eb'
                          : startColor,
                        color: isProcessing && lastSignedIndex !== index ? '#9ca3af' : 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: '500',
                        cursor: isProcessing ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {isProcessing && lastSignedIndex === index 
                        ? 'Processing...'
                        : 'Sign'
                      }
                    </button>
                  </div>
                </div>
              )
            })
          }
        </div>
      </div>

      {announceStatus && (
        <div style={{
          background: announceStatus.includes('✅') || announceStatus.includes('📡') || announceStatus.includes('🎉') 
            ? '#d1fae5'
            : '#fee2e2',
          padding: '0.75rem',
          borderRadius: '6px',
          marginBottom: '1rem',
          border: `1px solid ${announceStatus.includes('✅') || announceStatus.includes('📡') || announceStatus.includes('🎉') ? '#10b981' : '#ef4444'}`,
          fontSize: '0.85rem',
          color: '#374151'
        }}>
          {announceStatus}
        </div>
      )}

      {signedTransaction && (
        <div style={{
          background: '#dbeafe',
          padding: '0.75rem',
          borderRadius: '6px',
          marginTop: '1rem',
          border: '1px solid #3b82f6'
        }}>
          <div style={{ fontSize: '0.8rem', color: '#1e40af', marginBottom: '0.5rem', fontWeight: '500' }}>
            Signed Transaction
          </div>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '0.5rem',
            borderRadius: '4px',
            fontFamily: 'monospace',
            fontSize: '0.7rem',
            wordBreak: 'break-all',
            maxHeight: '100px',
            overflow: 'auto',
            color: '#4b5563'
          }}>
            {signedTransaction}
          </div>
        </div>
      )}
    </div>
  )
}

export default App