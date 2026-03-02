/**
 * SearchBar — Glass-styled search input
 *
 * Provides a debounced search input for filtering tasks by title/description.
 * Features glass styling with a search icon.
 */

import React, {useState, useEffect, useRef} from 'react';
import {StyleSheet, View, TextInput, TouchableOpacity} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Colors from '../../constants/colors';
import {borderRadius, fontSize, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import {useDebounce} from '../../hooks/useDebounce';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Search tasks...',
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  // Fire onSearch when debounced value changes
  useEffect(() => {
    onSearchRef.current(debouncedQuery);
  }, [debouncedQuery]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.inputBackground,
          borderColor: colors.surfaceBorder,
        },
      ]}>
      <Ionicons name="search-outline" size={18} color={colors.textTertiary} style={styles.icon} />
      <TextInput
        style={[styles.input, {color: colors.text}]}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {query.length > 0 && (
        <TouchableOpacity onPress={() => setQuery('')} style={styles.clearButton}>
          <Ionicons name="close" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    paddingVertical: 4,
  },
  clearButton: {
    padding: spacing.xs,
  },
});

export default SearchBar;
