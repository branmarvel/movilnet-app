import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Alert,
  FlatList,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const [prefijo, setPrefijo] = useState('0416');
  const [telefono, setTelefono] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{ saldo: string; estado: string; corte: string } | null>(null);
  const [error, setError] = useState('');

  // Guardamos un array de strings con los números recientes
  const [recentNumbers, setRecentNumbers] = useState<string[]>([]);
  const [defaultNumber, setDefaultNumber] = useState<string | null>(null);

  // Cargar datos persistidos al iniciar
  useEffect(() => {
    loadPersistedData();
  }, []);

  const loadPersistedData = async () => {
    try {
      const savedRecents = await AsyncStorage.getItem('@recent_numbers');
      const savedDefault = await AsyncStorage.getItem('@default_number');

      if (savedRecents) {
        setRecentNumbers(JSON.parse(savedRecents));
      }
      if (savedDefault) {
        setDefaultNumber(savedDefault);
        setPrefijo(savedDefault.substring(0, 4));
        setTelefono(savedDefault.substring(4));
        // Consultar automáticamente si hay un predeterminado
        consultarSaldo(savedDefault);
      }
    } catch (e) {
      console.error("Error cargando datos", e);
    }
  };

  const formatPhoneNumber = (number: string) => {
    if (number.length === 11) {
      return `${number.substring(0, 4)}-${number.substring(4)}`;
    }
    return number;
  };

  const handleSetDefault = async (number: string) => {
    try {
      if (defaultNumber === number) {
        await AsyncStorage.removeItem('@default_number');
        setDefaultNumber(null);
      } else {
        await AsyncStorage.setItem('@default_number', number);
        setDefaultNumber(number);
      }
    } catch (e) {
      console.error("Error guardando predeterminado", e);
    }
  };

  const removeRecent = async (number: string) => {
    const newList = recentNumbers.filter(num => num !== number);
    setRecentNumbers(newList);
    await AsyncStorage.setItem('@recent_numbers', JSON.stringify(newList));
    if (defaultNumber === number) {
      handleSetDefault(number);
    }
  };

  const addToRecents = async (number: string) => {
    // Si ya existe, lo movemos al principio, sino lo agregamos al principio
    const newList = [number, ...recentNumbers.filter(n => n !== number)].slice(0, 5); // Máximo 5 recientes
    setRecentNumbers(newList);
    await AsyncStorage.setItem('@recent_numbers', JSON.stringify(newList));
  };

  const consultarSaldo = async (numToConsult?: string) => {
    const targetNumber = numToConsult || `${prefijo}${telefono}`;

    if (!targetNumber || targetNumber.length < 11) {
      setError('Número inválido (ej. 04261234567)');
      return;
    }

    setLoading(true);
    setError('');
    setData(null);
    Keyboard.dismiss();

    try {
      let response;
      const fetchConfig = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0 (Linux; Android 10; SM-G960U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/88.0.4324.181 Mobile Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Origin': 'http://www.movilnet.com.ve',
          'Referer': 'http://www.movilnet.com.ve/consultarabono/Balance'
        },
        body: `telefono=${targetNumber}`,
      };

      try {
        response = await fetch('http://www.movilnet.com.ve/consultarabono/Chek?watch=c', fetchConfig);
      } catch (e) {
        // Fallback: If DNS or standard routing fails inside Emulator, connect by direct IP
        response = await fetch('http://190.76.240.244/consultarabono/Chek?watch=c', {
          ...fetchConfig,
          headers: { ...fetchConfig.headers, 'Host': 'www.movilnet.com.ve' }
        });
      }

      const html = await response.text();

      const saldoMatch = html.match(/Saldo Bs\.:\s*<\/span>\s*(.*?)\s*<\/div>/i);
      const estadoMatch = html.match(/Estado\s*:\s*<\/span>\s*(.*?)\s*<\/div>/i);
      const corteMatch = html.match(/D&iacute;a de corte:\s*<\/span>\s*(.*?)\s*<\/div>/i);

      if (saldoMatch) {
        setData({
          saldo: saldoMatch[1].trim(),
          estado: estadoMatch ? estadoMatch[1].trim() : 'Desconocido',
          corte: corteMatch ? corteMatch[1].trim() : 'Desconocido',
        });

        // Si la consulta fue exitosa, lo guardamos automáticamente en recientes
        addToRecents(targetNumber);
      } else {
        setError('No se pudo obtener el saldo. Verifica el número.');
      }
    } catch (err: any) {
      console.error("Fetch error details:", err);
      setError(`Error de red: ${err.message || 'Desconocido'}`);
    } finally {
      setLoading(false);
    }
  };

  const renderRecentItem = ({ item }: { item: string }) => {
    const isSelected = telefono === item;
    const isDefault = defaultNumber === item;

    return (
      <TouchableOpacity
        style={[styles.frequentCard, isSelected && styles.frequentCardActive]}
        onPress={() => {
          setPrefijo(item.substring(0, 4));
          setTelefono(item.substring(4));
          consultarSaldo(item);
        }}
        onLongPress={() => {
          Alert.alert(
            "Opciones",
            `${formatPhoneNumber(item)}`,
            [
              { text: "Cancelar", style: "cancel" },
              { text: "Eliminar", onPress: () => removeRecent(item), style: "destructive" },
              { text: isDefault ? "Quitar Predeterminado" : "Hacer Predeterminado", onPress: () => handleSetDefault(item) }
            ]
          );
        }}
      >
        <View style={styles.frequentIconContainer}>
          <Ionicons name="call" size={20} color={isSelected ? "#FFF" : "#F97316"} />
          {isDefault && (
            <View style={styles.starBadge}>
              <Ionicons name="star" size={10} color="#FFF" />
            </View>
          )}
        </View>
        <Text style={[styles.frequentNum, isSelected && styles.textWhite]}>
          {formatPhoneNumber(item)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <StatusBar style="light" />

        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>

          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="phone-portrait" size={40} color="#FFF" />
            </View>
            <Text style={styles.title}>Movilnet Plus</Text>
          </View>

          {recentNumbers.length > 0 && (
            <View style={styles.frequentSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Historial de Números</Text>
                <Text style={styles.sectionSubtitle}>Mantén presionado para fijar o borrar</Text>
              </View>
              <FlatList
                horizontal
                data={recentNumbers}
                renderItem={renderRecentItem}
                keyExtractor={item => item}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.frequentList}
              />
            </View>
          )}

          <View style={styles.card}>
            <View style={styles.inputHeader}>
              <Text style={styles.label}>Número a Consultar</Text>
            </View>

            <View style={styles.inputWrapper}>
              <TouchableOpacity
                style={styles.prefixSelector}
                onPress={() => setPrefijo(p => p === '0416' ? '0426' : '0416')}
                activeOpacity={0.7}
              >
                <Text style={styles.prefixText}>{prefijo}</Text>
                <Ionicons name="swap-vertical" size={16} color="#F97316" />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="1234567"
                placeholderTextColor="#64748B"
                keyboardType="phone-pad"
                value={telefono}
                onChangeText={setTelefono}
                maxLength={7}
              />
              {telefono.length > 0 && (
                <TouchableOpacity onPress={() => setTelefono('')}>
                  <Ionicons name="close-circle" size={20} color="#64748B" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={() => consultarSaldo()}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.buttonContent}>
                  <Text style={styles.buttonText}>Consultar Ahora</Text>
                  <Ionicons name="arrow-forward" size={20} color="#FFF" style={{ marginLeft: 8 }} />
                </View>
              )}
            </TouchableOpacity>

            {error ? (
              <View style={styles.errorBadge}>
                <Ionicons name="alert-circle" size={16} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
          </View>

          {data && (
            <View style={styles.resultContainer}>
              <View style={[styles.card, styles.resultCard]}>
                <View style={styles.resultItem}>
                  <Text style={styles.resultLabel}>Saldo Disponible</Text>
                  <View style={styles.saldoRow}>
                    <Text style={styles.saldoSymbol}>Bs.</Text>
                    <Text style={styles.saldoValue}>{data.saldo}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                  <View style={styles.flex1}>
                    <Text style={styles.resultLabel}>Estado</Text>
                    <View style={styles.estadoBadge}>
                      <Text style={styles.estadoText}>{data.estado}</Text>
                    </View>
                  </View>

                  <View style={styles.flex1}>
                    <Text style={styles.resultLabel}>Día de Corte</Text>
                    <Text style={styles.resultValue}>{data.corte}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
          <TouchableOpacity
            onPress={() => Linking.openURL('https://portafolio-brandon-bello.web.app/')}
            activeOpacity={0.7}
            style={styles.footerContainer}
          >
            <Text style={styles.footerText}>Creado con ❤️ por Brandon Bello</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#F97316',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  frequentSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: 11,
  },
  frequentList: {
    paddingLeft: 4,
  },
  frequentCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    marginRight: 12,
    minWidth: 110,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  frequentCardActive: {
    backgroundColor: '#F97316',
    borderColor: '#FB923C',
  },
  frequentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  starBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EAB308',
    borderRadius: 8,
    padding: 2,
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  frequentNum: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  textWhite: { color: '#FFF' },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 5,
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 20,
  },
  prefixSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    marginRight: 12,
    borderRightWidth: 1,
    borderRightColor: '#334155',
    paddingVertical: 14,
  },
  prefixText: {
    color: '#F97316',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 4,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#F97316',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
  },
  errorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 8,
  },
  resultContainer: {
    marginTop: 4,
  },
  resultCard: {
    borderColor: '#F97316',
    backgroundColor: '#1E293B',
  },
  resultItem: {
    alignItems: 'center',
  },
  saldoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  saldoSymbol: {
    color: '#38BDF8',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 8,
    marginRight: 4,
  },
  saldoValue: {
    fontSize: 52,
    fontWeight: '900',
    color: '#38BDF8',
  },
  resultLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex1: {
    flex: 1,
    alignItems: 'center',
  },
  estadoBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  estadoText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  resultValue: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 20,
    width: '100%',
  },
  footerContainer: {
    marginTop: 30,
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  }
});
