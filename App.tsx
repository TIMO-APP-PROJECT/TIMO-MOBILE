import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  View,
  SafeAreaView,
  Alert,
  Text,
  TouchableOpacity,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useState } from 'react';

export default function App() {
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [currentUrl, setCurrentUrl] = useState('');
  const [apiData, setApiData] = useState<any>(null);

  const webViewUrl = 'https://timo-tau.vercel.app/';

  const handleNavigationStateChange = (navState: any) => {
    setCanGoBack(navState.canGoBack);
    setCanGoForward(navState.canGoForward);
    setCurrentUrl(navState.url);
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    Alert.alert('웹페이지 로드 오류', nativeEvent.description);
  };

  // 웹뷰에서 메시지 받기
  const handleMessage = (event: any) => {
    console.log('=== 메시지 수신 ===');
    console.log('이벤트 전체:', event);
    console.log('nativeEvent:', event.nativeEvent);
    console.log('원본 데이터:', event.nativeEvent.data);

    try {
      const data = JSON.parse(event.nativeEvent.data);
      console.log('파싱 성공:', data);

      // 모든 메시지 처리 (타입 상관없이)
      setApiData(data);
      Alert.alert('메시지 받음!', `데이터: ${JSON.stringify(data)}`);
    } catch (error) {
      console.error('파싱 실패:', error);
      console.log('파싱 실패한 원본 데이터:', event.nativeEvent.data);
      Alert.alert(
        '파싱 오류',
        `오류: ${error.toString()}\n원본: ${event.nativeEvent.data}`
      );
    }
  };

  const handleRefresh = () => {
    Alert.alert('새로고침', '웹페이지를 새로고침합니다.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" backgroundColor="#4A90E2" />

      {/* 앱 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>TIMO 웹뷰 앱</Text>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Text style={styles.refreshText}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* URL 표시 바 */}
      <View style={styles.urlBar}>
        <Text style={styles.urlText} numberOfLines={1}>
          📍 {currentUrl || webViewUrl}
        </Text>
      </View>

      {/* 웹뷰 컨테이너 (박스 효과) */}
      <View style={styles.webviewContainer}>
        <WebView
          source={{ uri: webViewUrl }}
          style={styles.webview}
          onNavigationStateChange={handleNavigationStateChange}
          onError={handleError}
          onMessage={handleMessage}
          startInLoadingState={true}
          scalesPageToFit={true}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowsBackForwardNavigationGestures={true}
          injectedJavaScript={`
            // 앱과 통신하는 함수 정의
            window.sendToApp = function(data) {
              try {
                const message = JSON.stringify({
                  type: 'API_RESPONSE',
                  payload: data,
                  timestamp: Date.now()
                });
                console.log('웹에서 앱으로 전송:', message);
                window.ReactNativeWebView.postMessage(message);
              } catch (error) {
                console.error('sendToApp 오류:', error);
              }
            };
            
            // fetch API 가로채기 - 실제 API 호출 감지
            const originalFetch = window.fetch;
            window.fetch = function(...args) {
              console.log('API 호출 감지:', args[0]);
              
              return originalFetch.apply(this, args)
                .then(response => {
                  console.log('API 응답 받음:', response.status);
                  
                  // 응답 데이터를 앱으로 전송
                  if (response.ok) {
                    response.clone().json()
                      .then(data => {
                        console.log('API 응답 데이터:', data);
                        window.sendToApp({
                          url: args[0],
                          status: response.status,
                          data: data
                        });
                      })
                      .catch(err => {
                        console.log('JSON 파싱 실패, 텍스트로 시도');
                        response.clone().text()
                          .then(text => {
                            window.sendToApp({
                              url: args[0],
                              status: response.status,
                              data: text
                            });
                          });
                      });
                  }
                  
                  return response;
                })
                .catch(error => {
                  console.error('API 호출 실패:', error);
                  return Promise.reject(error);
                });
            };
            
            // XMLHttpRequest도 가로채기
            const originalXHR = window.XMLHttpRequest;
            window.XMLHttpRequest = function() {
              const xhr = new originalXHR();
              const originalSend = xhr.send;
              
              xhr.send = function(data) {
                console.log('XHR 요청 감지');
                
                xhr.addEventListener('load', function() {
                  if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                      const responseData = JSON.parse(xhr.responseText);
                      window.sendToApp({
                        method: 'XHR',
                        status: xhr.status,
                        data: responseData
                      });
                    } catch {
                      window.sendToApp({
                        method: 'XHR',
                        status: xhr.status,
                        data: xhr.responseText
                      });
                    }
                  }
                });
                
                return originalSend.apply(this, arguments);
              };
              
              return xhr;
            };
            
            // 페이지 로드 완료 알림
            console.log('웹뷰 JavaScript 로드 완료');
            true;
          `}
        />
      </View>

      {/* API 데이터 표시 영역 */}
      {apiData && (
        <View style={styles.apiDataContainer}>
          <Text style={styles.apiDataTitle}>📡 API 응답 데이터:</Text>
          <Text style={styles.apiDataText} numberOfLines={3}>
            {JSON.stringify(apiData, null, 2)}
          </Text>
        </View>
      )}

      {/* 하단 네비게이션 바 */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.navButton, !canGoBack && styles.disabledButton]}
          disabled={!canGoBack}
        >
          <Text style={styles.navButtonText}>← 뒤로</Text>
        </TouchableOpacity>

        <View style={styles.statusContainer}>
          <Text style={styles.statusText}>
            {apiData ? '✅ API 연결됨' : 'API 대기중'}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.navButton, !canGoForward && styles.disabledButton]}
          disabled={!canGoForward}
        >
          <Text style={styles.navButtonText}>앞으로 →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4A90E2',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 8,
  },
  refreshText: {
    fontSize: 20,
  },
  urlBar: {
    backgroundColor: '#E8F4FD',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#D0D0D0',
  },
  urlText: {
    fontSize: 14,
    color: '#666',
  },
  webviewContainer: {
    flex: 1,
    margin: 10,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    backgroundColor: 'white',
  },
  webview: {
    flex: 1,
  },
  bottomBar: {
    backgroundColor: '#FFFFFF',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingHorizontal: 20,
  },
  navButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#C0C0C0',
  },
  navButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  apiDataContainer: {
    backgroundColor: '#F8F9FA',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
  },
  apiDataTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  apiDataText: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'monospace',
    backgroundColor: 'white',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statusContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
});
