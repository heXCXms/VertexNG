import {UIDataOptions} from '@ui/common/resources/interface/UIDataOptions';
import {IPageableData} from '../../../../data/data';

export class UIDataMapper {
	static mapToUIData<T>(data: T[], id: keyof T, label: keyof T): UIDataOptions<T>[] {
		return data.map(_ => ({
			id: _[id],
			label: _[label],
			data: _,
		} as UIDataOptions<T>));
	}

	static mapToPaginatedUIData<T>(data: IPageableData<T>, id: keyof T, label: keyof T): IPageableData<UIDataOptions> {
		const { items, ...other } = data;
		const updatedData =  items?.map(_ => ({
			id: _[id],
			label: _[label],
			data: _,
		} as UIDataOptions<T>));
		return { items: updatedData, ...other };
	}
}
