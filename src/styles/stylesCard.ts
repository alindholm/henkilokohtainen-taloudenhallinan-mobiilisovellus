import { StyleSheet } from "react-native";

export const stylesCard = StyleSheet.create({
    // Card //
    card: {
        width: '90%',
        height: '80%',
        backgroundColor: 'white',
        borderRadius: 25,
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 20,
        overflow: 'hidden',
    },

    contentContainer: {
        flex: 1,
    },

    title: {
        fontSize: 28,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 30,
    },

    tableRow: {
        flexDirection: 'row',
        marginBottom: 20,
        alignItems: 'center',
    },

    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderColor: '#ccc',
        paddingTop: 20,
        marginTop: 30,
    },

    totalText: {
        fontSize: 20,
        fontWeight: '700',
    },
    emptyText: {
        textAlign: 'center',
        color: '#777',
        fontSize: 15,
        marginVertical: 20,
    },

    addButton: {
        color: '#0066ff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 20,
        alignSelf: 'flex-end'
    },

    pagination: {
        flexDirection: 'row',
        alignSelf: 'center'
    },

    dot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: '#666',
        marginHorizontal: 5,
    },

    activeDot: {
        backgroundColor: '#333',
    },
    copyButton: {
        borderWidth: 1,
        borderColor: '#0066ff',
        borderRadius: 20,
        paddingVertical: 10,
        paddingHorizontal: 16,
        alignSelf: 'center',
        marginBottom: 16,
        marginTop: 16,
    },

    copyButtonText: {
        color: '#0066ff',
        fontSize: 15,
        fontWeight: '700',
    },


})
