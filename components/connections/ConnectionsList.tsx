import type React from "react"
import { FlatList, View, Text, StyleSheet } from "react-native"

interface ConnectionsListProps {
  data: any[]
  renderItem: (item: any) => React.ReactNode
  emptyMessage: string
  isLoading: boolean
  onRefresh?: () => void
  refreshing?: boolean
}

export const ConnectionsList: React.FC<ConnectionsListProps> = ({
  data,
  renderItem,
  emptyMessage,
  isLoading,
  onRefresh,
  refreshing = false,
}) => {
  return (
    <FlatList
      data={data}
      renderItem={({ item }) => renderItem(item)}
      keyExtractor={(item) => ("id" in item ? item.id : item.uid)}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>{emptyMessage}</Text>
        </View>
      }
      scrollEnabled={false}
    />
  )
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 14,
    color: "#999",
  },
})
